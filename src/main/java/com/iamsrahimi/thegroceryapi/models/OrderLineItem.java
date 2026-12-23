package com.iamsrahimi.thegroceryapi.models;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "order_line_items")
public class OrderLineItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int orderLineItemId;
    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id")
    private Order order;
    private int productId, quantity;
    private BigDecimal salesPrice, discount;

    protected OrderLineItem() {}

    public OrderLineItem(Order order, ShoppingCartItem item) {
        this.order = order;
        productId = item.getProductId();
        quantity = item.getQuantity();
        salesPrice = item.getProduct().getPrice();
        discount = item.getDiscountPercent();
    }

    public int getProductId() { return productId; }
    public int getQuantity() { return quantity; }
    public BigDecimal getSalesPrice() { return salesPrice; }
    public BigDecimal getDiscount() { return discount; }
}
