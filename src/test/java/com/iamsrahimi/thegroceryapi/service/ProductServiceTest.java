package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.Product;
import com.iamsrahimi.thegroceryapi.repository.CategoryRepository;
import com.iamsrahimi.thegroceryapi.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock ProductRepository products;
    @Mock CategoryRepository categories;
    @InjectMocks ProductService service;

    private Product apple() {
        Product product = new Product();
        product.setName(" Apple ");
        product.setCategoryId(2);
        product.setPrice(new BigDecimal("3.00"));
        product.setStock(10);
        return product;
    }

    @Test
    void createTrimsNameAndIgnoresSubmittedId() {
        Product input = apple();
        input.setProductId(99);
        when(categories.existsById(2)).thenReturn(true);
        service.create(input);
        verify(products).save(input);
        assertEquals(0, input.getProductId());
        assertEquals("Apple", input.getName());
    }

    @Test
    void negativeStockCannotBeSaved() {
        Product input = apple();
        input.setStock(-1);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.create(input));
        assertEquals(400, ex.getStatusCode().value());
        verifyNoInteractions(products);
    }

    @Test
    void updateChangesPriceAndStockWithoutChangingId() {
        Product saved = apple();
        saved.setProductId(8);
        Product input = apple();
        input.setPrice(new BigDecimal("4.25"));
        input.setStock(15);
        when(categories.existsById(2)).thenReturn(true);
        when(products.findById(8)).thenReturn(Optional.of(saved));
        service.update(8, input);
        verify(products).save(saved);
        assertEquals(8, saved.getProductId());
        assertEquals(15, saved.getStock());
        assertEquals(new BigDecimal("4.25"), saved.getPrice());
    }
}
