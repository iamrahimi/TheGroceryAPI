package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.ShoppingCart;
import com.iamsrahimi.thegroceryapi.repository.ShoppingCartRepository;
import org.springframework.stereotype.Service;


@Service
public class ShoppingCartService
{
    // a shopping cart is built from cart rows plus a product lookup for each row
    private final ShoppingCartRepository shoppingCartRepository;
    private final ProductService productService;

    public ShoppingCartService(ShoppingCartRepository shoppingCartRepository, ProductService productService)
    {
        this.shoppingCartRepository = shoppingCartRepository;
        this.productService = productService;
    }

    public ShoppingCart getByUserId(int userId)
    {
        // load the user's cart rows, look up each product, and build the ShoppingCart
        return null;
    }

    // add additional methods here
}
