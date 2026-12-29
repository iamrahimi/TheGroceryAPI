package com.iamsrahimi.thegroceryapi.models;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// NEW FEATURE: Map confirmed purchases to the orders table.
@Entity
@Table(name = "orders")
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private int orderId;
    @Column(name = "user_id", nullable = false)
    private int userId;
    @Column(name = "date", nullable = false)
    private LocalDateTime date = LocalDateTime.now();
    // BUG FIX: Match the expanded 200-character order address column to the profile limit.
    @Column(nullable = false, length = 200)
    private String address;
    @Column(nullable = false, length = 50)
    private String city, state;
    @Column(nullable = false, length = 20)
    private String zip;
    @Column(name = "shipping_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal shippingAmount = BigDecimal.ZERO;

    // NEW FEATURE: Persist order line items together with the order.
    @OneToMany(mappedBy = "order", cascade = CascadeType.PERSIST)
    @OrderBy("orderLineItemId ASC")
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

    public BigDecimal getTotal() {
        return items.stream().map(OrderLineItem::getLineTotal)
                .reduce(shippingAmount, BigDecimal::add);
    }

    public BigDecimal getShippingAmount() { return shippingAmount; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getZip() { return zip; }
    public int getOrderId() { return orderId; }
    public int getUserId() { return userId; }
    public LocalDateTime getDate() { return date; }
    public List<OrderLineItem> getItems() { return items; }
}
