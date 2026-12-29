package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.*;
import com.iamsrahimi.thegroceryapi.repository.OrderRepository;
import com.iamsrahimi.thegroceryapi.repository.ProductRepository;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final ShoppingCartService carts;
    private final ProfileService profiles;

    private final ProductRepository products;

    public OrderService(OrderRepository orders, ShoppingCartService carts, ProfileService profiles,
                        ProductRepository products) {
        this.products = products;
        this.orders = orders;
        this.carts = carts;
        this.profiles = profiles;
    }

    // NEW FEATURE: Retrieve personal order history, newest first.
    @Transactional(readOnly = true)
    public java.util.List<Order> history(int userId) {
        return orders.findDistinctByUserIdOrderByDateDescOrderIdDesc(userId);
    }

    @Transactional(readOnly = true)
    public java.util.List<Order> allOrders() {
        return orders.findDistinctByOrderByDateDescOrderIdDesc();
    }

    // BUG FIX: Compare the reviewed quantities and total with the current cart before checkout.
    public record Review(java.util.Map<Integer, Integer> quantities, java.math.BigDecimal total) {
        boolean matches(ShoppingCart cart) {
            return total != null && total.compareTo(cart.getTotal()) == 0
                    && quantities != null && quantities.size() == cart.getItems().size()
                    && cart.getItems().entrySet().stream().allMatch(entry ->
                        Integer.valueOf(entry.getValue().getQuantity()).equals(quantities.get(entry.getKey())));
        }
    }

    // NEW FEATURE: Persist checkout and inventory changes atomically; failures roll back.
    @Transactional
    public Order checkout(int userId, Review review) {
        carts.lockCart(userId);
        ShoppingCart cart = carts.getByUserId(userId);
        if (cart.getItems().isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        if (review != null && !review.matches(cart))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Review the updated cart");
        // BUG FIX: Stock previously stayed unchanged after purchases. Deduct every purchased quantity.
        // Take product locks in the same order for every customer. Throwing here
        // rolls back all earlier deductions in this checkout.
        // BUG FIX: Reject insufficient stock and roll back earlier deductions to prevent overselling.
        for (ShoppingCartItem item : new TreeMap<>(cart.getItems()).values()) {
            if (products.deductStock(item.getProductId(), item.getQuantity()) != 1) {
                throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "Insufficient stock for " + item.getProduct().getName());
            }
        }

        // NEW FEATURE: Save the order and its line items before clearing the cart.
        Order order = orders.saveAndFlush(new Order(profiles.getByUserId(userId), cart));
        carts.clear(userId);
        return order;
    }
}
