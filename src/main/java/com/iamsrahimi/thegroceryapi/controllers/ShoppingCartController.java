package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.ShoppingCart;
import com.iamsrahimi.thegroceryapi.service.ShoppingCartService;
import com.iamsrahimi.thegroceryapi.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/cart")
@PreAuthorize("isAuthenticated()")
@CrossOrigin
public class ShoppingCartController {
    private final ShoppingCartService service;
    private final UserService users;

    public ShoppingCartController(ShoppingCartService service, UserService users) {
        this.service = service;
        this.users = users;
    }

    private int userId(Principal principal) {
        return users.getByUserName(principal.getName()).getId();
    }

    @GetMapping
    public ShoppingCart getCart(Principal principal) {
        return service.getByUserId(userId(principal));
    }

    @PostMapping("/products/{id}")
    public ShoppingCart add(Principal principal, @PathVariable int id) {
        return service.add(userId(principal), id);
    }

    public record Quantity(int quantity) {}

    @PutMapping("/products/{id}")
    // NEW FEATURE: Change the quantity of an individual cart product.
    public ShoppingCart update(Principal principal, @PathVariable int id, @RequestBody Quantity body) {
        return service.update(userId(principal), id, body.quantity());
    }

    @DeleteMapping("/products/{id}")
    // NEW FEATURE: Remove one product line without deleting the entire cart.
    public ShoppingCart remove(Principal principal, @PathVariable("id") int id) {
        return service.remove(userId(principal), id);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    // NEW FEATURE: Empty only the signed-in customer cart.
    public void clear(Principal principal) {
        service.clear(userId(principal));
    }
}
