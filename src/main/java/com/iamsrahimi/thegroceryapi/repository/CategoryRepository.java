package com.iamsrahimi.thegroceryapi.repository;

import com.iamsrahimi.thegroceryapi.models.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer>
{
}
