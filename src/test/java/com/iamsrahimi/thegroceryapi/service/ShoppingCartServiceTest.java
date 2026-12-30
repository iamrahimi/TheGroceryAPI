package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.*;
import com.iamsrahimi.thegroceryapi.repository.ShoppingCartRepository;
import com.iamsrahimi.thegroceryapi.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShoppingCartServiceTest {
    @Mock ShoppingCartRepository rows;
    @Mock UserRepository users;
    @Mock ProductService products;
    @InjectMocks ShoppingCartService service;

    @BeforeEach
    void setUpCustomer() {
        when(users.findUserById(7)).thenReturn(Optional.of(new User()));
    }

    private CartItem existingItem() {
        Product apple = new Product();
        apple.setProductId(1);
        apple.setPrice(new BigDecimal("3.00"));
        CartItem row = new CartItem();
        row.setUserId(7);
        row.setProductId(1);
        row.setQuantity(2);
        when(rows.findByUserId(7)).thenReturn(List.of(row));
        when(products.getById(1)).thenReturn(apple);
        return row;
    }

    @Test
    void addingSameProductIncreasesExistingQuantity() {
        CartItem row = existingItem();
        when(rows.findByUserIdAndProductId(7, 1)).thenReturn(row);
        ShoppingCart cart = service.add(7, 1);
        assertEquals(3, cart.get(1).getQuantity());
        assertEquals(new BigDecimal("9.00"), cart.getTotal());
        verify(rows).save(row);
    }

    @Test
    void updateRecalculatesTotal() {
        CartItem row = existingItem();
        when(rows.findByUserIdAndProductId(7, 1)).thenReturn(row);
        assertEquals(new BigDecimal("12.00"), service.update(7, 1, 4).getTotal());
        assertEquals(4, row.getQuantity());
    }

    @Test
    void removeOnlyDeletesTheSelectedProduct() {
        existingItem();
        when(rows.deleteByUserIdAndProductId(7, 2)).thenReturn(1L);
        ShoppingCart cart = service.remove(7, 2);
        assertTrue(cart.contains(1));
        assertFalse(cart.contains(2));
        assertEquals(new BigDecimal("6.00"), cart.getTotal());
        verify(rows, never()).deleteByUserId(anyInt());
    }

    @Test
    void missingProductReturns404() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.remove(7, 99));
        assertEquals(404, ex.getStatusCode().value());
        verify(rows).deleteByUserIdAndProductId(7, 99);
    }

    @Test
    void zeroQuantityIsInvalidForUpdate() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.update(7, 1, 0));
        assertEquals(400, ex.getStatusCode().value());
        verifyNoInteractions(rows);
    }
}
