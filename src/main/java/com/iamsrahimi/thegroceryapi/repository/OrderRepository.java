package com.iamsrahimi.thegroceryapi.repository;

import com.iamsrahimi.thegroceryapi.models.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Integer> {
    // NEW FEATURE: Fetch all orders with receipt items for administrator access.
    @EntityGraph(attributePaths = {"items", "items.product"})
    List<Order> findDistinctByOrderByDateDescOrderIdDesc();

    // NEW FEATURE: Fetch customer-specific receipts and their products.
    @EntityGraph(attributePaths = {"items", "items.product"})
    List<Order> findDistinctByUserIdOrderByDateDescOrderIdDesc(int userId);
}
