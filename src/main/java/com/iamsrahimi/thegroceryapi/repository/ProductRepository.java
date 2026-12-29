package com.iamsrahimi.thegroceryapi.repository;

import com.iamsrahimi.thegroceryapi.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer>
{
    // BUG FIX: Atomic conditional stock deduction prevents negative inventory during concurrent checkout.
    // Check and deduct in one statement, even when two customers order concurrently.
    @Modifying
    @Query(value = "UPDATE products SET stock = stock - :qty WHERE product_id = :id AND stock >= :qty AND :qty > 0",
           nativeQuery = true)
    int deductStock(@Param("id") int productId, @Param("qty") int quantity);

    List<Product> findByCategoryId(int categoryId);
}
