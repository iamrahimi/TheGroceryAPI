package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Product;
import com.iamsrahimi.thegroceryapi.service.ProductService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductsControllerTest {
    @Mock ProductService products;
    @InjectMocks ProductsController controller;

    @Test
    void deleteUnusedProductReturns204() {
        when(products.getById(8)).thenReturn(new Product());
        assertEquals(204, controller.deleteProduct(8).getStatusCode().value());
        verify(products).delete(8);
    }

    @Test
    void deleteReferencedProductReturns409() {
        when(products.getById(8)).thenReturn(new Product());
        doThrow(new DataIntegrityViolationException("Product in order")).when(products).delete(8);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> controller.deleteProduct(8));
        assertEquals(409, ex.getStatusCode().value());
    }
}
