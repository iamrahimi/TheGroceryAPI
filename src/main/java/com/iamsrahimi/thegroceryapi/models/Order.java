package com.iamsrahimi.thegroceryapi.models;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int orderId;
    private int userId;
    private LocalDateTime date = LocalDateTime.now();
    private String address, city, state, zip;
    private BigDecimal shippingAmount = BigDecimal.ZERO;

    @OneToMany(mappedBy = "order", cascade = CascadeType.PERSIST)
    private List<OrderLineItem> items = new ArrayList<>();

    protected Order() {}

    public Order(Profile profile, ShoppingCart cart) {
        userId = profile.getUserId();
        address = profile.getAddress();
        city = profile.getCity();
        state = profile.getState();
        zip = profile.getZip();
        for (ShoppingCartItem item : cart.getItems().values())
            items.add(new OrderLineItem(this, item));
    }

    public int getOrderId() { return orderId; }
    public int getUserId() { return userId; }
    public LocalDateTime getDate() { return date; }
    public List<OrderLineItem> getItems() { return items; }
}
