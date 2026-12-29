package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.*;
import com.iamsrahimi.thegroceryapi.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final ShoppingCartService carts;
    private final ProfileService profiles;

    public OrderService(OrderRepository orders, ShoppingCartService carts, ProfileService profiles) {
        this.orders = orders;
        this.carts = carts;
        this.profiles = profiles;
    }

    @Transactional(readOnly = true)
    public java.util.List<Order> history(int userId) {
        return orders.findDistinctByUserIdOrderByDateDescOrderIdDesc(userId);
    }

    public record Review(java.util.Map<Integer, Integer> quantities, java.math.BigDecimal total) {
        boolean matches(ShoppingCart cart) {
            return total != null && total.compareTo(cart.getTotal()) == 0
                    && quantities != null && quantities.size() == cart.getItems().size()
                    && cart.getItems().entrySet().stream().allMatch(entry ->
                        Integer.valueOf(entry.getValue().getQuantity()).equals(quantities.get(entry.getKey())));
        }
    }

    @Transactional
    public Order checkout(int userId, Review review) {
        carts.lockCart(userId);
        ShoppingCart cart = carts.getByUserId(userId);
        if (cart.getItems().isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        if (review != null && !review.matches(cart))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Review the updated cart");
        Order order = orders.saveAndFlush(new Order(profiles.getByUserId(userId), cart));
        carts.clear(userId);
        return order;
    }
}
