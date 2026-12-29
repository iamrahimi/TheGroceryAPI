package com.iamsrahimi.thegroceryapi.models;

import jakarta.persistence.*;
import java.math.BigDecimal;

// NEW FEATURE: Store purchased quantities, prices and discounts in order_line_items.
@Entity
@Table(name = "order_line_items")
public class OrderLineItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_line_item_id")
    private int orderLineItemId;
    @ManyToOne(optional = false)
    @JoinColumn(name = "order_id")
    private Order order;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @Column(nullable = false)
    private int quantity;
    @Column(name = "sales_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal salesPrice;
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal discount;

    protected OrderLineItem() {}

    // NEW FEATURE: Capture the purchase price and quantity from the cart at checkout.
    public OrderLineItem(Order order, ShoppingCartItem item) {
        this.order = order;
        product = item.getProduct();
        quantity = item.getQuantity();
        salesPrice = item.getProduct().getPrice();
        discount = item.getDiscountPercent();
    }

    public BigDecimal getLineTotal() {
        return salesPrice.multiply(BigDecimal.valueOf(quantity))
                .multiply(BigDecimal.ONE.subtract(discount))
                .setScale(2, java.math.RoundingMode.HALF_UP);
    }

    public String getProductName() { return product.getName(); }
    public int getProductId() { return product.getProductId(); }
    public int getQuantity() { return quantity; }
    public BigDecimal getSalesPrice() { return salesPrice; }
    public BigDecimal getDiscount() { return discount; }
}
