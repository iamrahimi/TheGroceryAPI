package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.*;
import com.iamsrahimi.thegroceryapi.repository.OrderRepository;
import com.iamsrahimi.thegroceryapi.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock OrderRepository orders;
    @Mock ProductRepository products;
    @Mock ShoppingCartService carts;
    @Mock ProfileService profiles;
    @InjectMocks OrderService service;

    private final ShoppingCart cart = new ShoppingCart();

    private void add(int id, int quantity, String price) {
        Product product = new Product();
        product.setProductId(id);
        product.setPrice(new BigDecimal(price));
        product.setName("Item " + id);
        ShoppingCartItem item = new ShoppingCartItem();
        item.setProduct(product);
        item.setQuantity(quantity);
        cart.add(item);
    }

    @Test
    void checkoutDeductsEachQuantityAndSavesBeforeClearing() {
        // Two apples at $3 and one pear at $2.
        add(1, 2, "3.00");
        add(2, 1, "2.00");
        Profile profile = new Profile();
        profile.setUserId(7);
        profile.setAddress("12 Pine Street");
        when(carts.getByUserId(7)).thenReturn(cart);
        when(profiles.getByUserId(7)).thenReturn(profile);
        when(products.deductStock(1, 2)).thenReturn(1);
        when(products.deductStock(2, 1)).thenReturn(1);
        when(orders.saveAndFlush(any(Order.class))).thenAnswer(call -> call.getArgument(0));

        OrderService.Review review = new OrderService.Review(Map.of(1, 2, 2, 1), new BigDecimal("8.00"));
        Order order = service.checkout(7, review);

        assertEquals(7, order.getUserId());
        assertEquals("12 Pine Street", order.getAddress());
        assertEquals(2, order.getItems().size());
        assertEquals(new BigDecimal("8.00"), order.getTotal());
        InOrder sequence = inOrder(carts, products, orders);
        sequence.verify(carts).lockCart(7);
        sequence.verify(products).deductStock(1, 2);
        sequence.verify(products).deductStock(2, 1);
        sequence.verify(orders).saveAndFlush(order);
        sequence.verify(carts).clear(7);
    }

    @Test
    void emptyCartReturns400() {
        when(carts.getByUserId(7)).thenReturn(cart);
        assertRejected(400, null);
        verifyNoInteractions(products);
    }

    @Test
    void changedTotalRequiresAnotherReview() {
        add(1, 2, "3.00");
        when(carts.getByUserId(7)).thenReturn(cart);
        assertRejected(409, new OrderService.Review(Map.of(1, 2), new BigDecimal("5.00")));
        verifyNoInteractions(products);
    }

    @Test
    void changedQuantityIsRejectedEvenWhenTotalMatches() {
        add(1, 2, "3.00");
        when(carts.getByUserId(7)).thenReturn(cart);
        assertRejected(409, new OrderService.Review(Map.of(1, 1), new BigDecimal("6.00")));
        verifyNoInteractions(products);
    }

    @Test
    void insufficientStockOnSecondItemKeepsCartAndSkipsOrder() {
        add(1, 3, "2.00");
        add(2, 2, "1.50");
        when(carts.getByUserId(7)).thenReturn(cart);
        when(products.deductStock(1, 3)).thenReturn(1);
        when(products.deductStock(2, 2)).thenReturn(0);
        assertRejected(422, null);
        verify(products).deductStock(2, 2);
        // Actual rollback of the first deduction requires a database integration test.
    }

    private void assertRejected(int status, OrderService.Review review) {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.checkout(7, review));
        assertEquals(status, ex.getStatusCode().value());
        verifyNoInteractions(orders);
        verify(carts, never()).clear(anyInt());
    }

    @Test
    void failedOrderSaveDoesNotClearCart() {
        add(1, 1, "3.00");
        when(carts.getByUserId(7)).thenReturn(cart);
        when(products.deductStock(1, 1)).thenReturn(1);
        when(profiles.getByUserId(7)).thenReturn(new Profile());
        when(orders.saveAndFlush(any(Order.class))).thenThrow(new IllegalStateException("Save failed"));
        assertThrows(IllegalStateException.class, () -> service.checkout(7, null));
        verify(carts, never()).clear(anyInt());
    }

    @Test
    void historyUsesOnlyTheRequestedCustomer() {
        List<Order> expected = List.of(new Order(new Profile(), cart));
        when(orders.findDistinctByUserIdOrderByDateDescOrderIdDesc(7)).thenReturn(expected);
        assertEquals(expected, service.history(7));
        verify(orders, never()).findAll();
    }
}
