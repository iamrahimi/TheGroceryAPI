package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.iamsrahimi.thegroceryapi.repository.ShoppingCartRepository;
import org.springframework.stereotype.Service;
import com.iamsrahimi.thegroceryapi.repository.UserRepository;


@Service
@Transactional
public class ShoppingCartService
{
    // a shopping cart is built from cart rows plus a product lookup for each row
    private final ShoppingCartRepository shoppingCartRepository;
    private final ProductService productService;

    private final UserRepository users;

    public ShoppingCartService(ShoppingCartRepository shoppingCartRepository, ProductService productService,
                               UserRepository users)
    {
        this.shoppingCartRepository = shoppingCartRepository;
        this.productService = productService;
        this.users = users;
    }

    private Product product(int id) {
        Product product = productService.getById(id);
        if (product == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return product;
    }

    public ShoppingCart getByUserId(int userId) {
        ShoppingCart cart = new ShoppingCart();
        for (CartItem row : shoppingCartRepository.findByUserId(userId)) {
            ShoppingCartItem item = new ShoppingCartItem();
            item.setProduct(product(row.getProductId()));
            item.setQuantity(row.getQuantity());
            cart.add(item);
        }
        return cart;
    }

    // NEW FEATURE: Add a product or increase its quantity by one.
    public ShoppingCart add(int userId, int productId) {
        lockCart(userId);
        product(productId);
        CartItem row = shoppingCartRepository.findByUserIdAndProductId(userId, productId);
        if (row == null) {
            row = new CartItem();
            row.setUserId(userId);
            row.setProductId(productId);
            row.setQuantity(1);
        } else {
            row.setQuantity(row.getQuantity() + 1);
        }
        shoppingCartRepository.save(row);
        return getByUserId(userId);
    }

    // NEW FEATURE: Set the quantity of a single cart line; reject nonpositive quantities.
    public ShoppingCart update(int userId, int productId, int quantity) {
        lockCart(userId);
        if (quantity < 1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        CartItem row = shoppingCartRepository.findByUserIdAndProductId(userId, productId);
        if (row == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        row.setQuantity(quantity);
        return getByUserId(userId);
    }

    // NEW FEATURE: Delete only the selected product for this user.
    public ShoppingCart remove(int userId, int productId) {
        lockCart(userId);
        if (shoppingCartRepository.deleteByUserIdAndProductId(userId, productId) == 0)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product is not in cart");
        return getByUserId(userId);
    }

    // Serialize checkout and cart changes even when the cart has no rows yet.
    // BUG FIX: Serialize cart changes and checkout using a user-row lock.
    public void lockCart(int userId) {
        users.findUserById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // NEW FEATURE: Clear cart rows after successful checkout or a clear-cart request.
    public void clear(int userId) {
        lockCart(userId);
        shoppingCartRepository.deleteByUserId(userId);
    }
}
