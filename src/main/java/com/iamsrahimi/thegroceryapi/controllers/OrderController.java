package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Order;
import com.iamsrahimi.thegroceryapi.service.OrderService;
import com.iamsrahimi.thegroceryapi.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/orders")
@PreAuthorize("isAuthenticated()")
@CrossOrigin
public class OrderController {
    private final OrderService service;
    private final UserService users;

    public OrderController(OrderService service, UserService users) {
        this.service = service;
        this.users = users;
    }

    private int userId(Principal principal) {
        return users.getByUserName(principal.getName()).getId();
    }

    @GetMapping
    public java.util.List<Order> myOrders(Principal principal) {
        return service.history(userId(principal));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Order checkout(Principal principal, @RequestBody(required = false) OrderService.Review review) {
        return service.checkout(userId(principal), review);
    }
}
