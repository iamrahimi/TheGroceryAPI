package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Category;
import com.iamsrahimi.thegroceryapi.models.Product;
import com.iamsrahimi.thegroceryapi.service.CategoryService;
import com.iamsrahimi.thegroceryapi.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/categories")
@CrossOrigin
public class CategoriesController {
    private final CategoryService categories;
    private final ProductService products;

    public CategoriesController(CategoryService categories, ProductService products) {
        this.categories = categories;
        this.products = products;
    }

    @GetMapping
    public List<Category> getAll() {
        return categories.getAllCategories();
    }

    @GetMapping("/{id}")
    public Category getById(@PathVariable("id") int id) {
        return categories.getById(id);
    }

    @GetMapping("/{id}/products")
    // NEW FEATURE: Return products belonging to the selected category.
    public List<Product> getProductsById(@PathVariable("id") int id) {
        categories.getById(id);
        return products.listByCategoryId(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    // NEW FEATURE: Create categories for the admin management screen.
    public Category addCategory(@RequestBody Category category) {
        return categories.create(category);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    // NEW FEATURE: Edit a category using its existing ID.
    public Category updateCategory(@PathVariable("id") int id, @RequestBody Category category) {
        return categories.update(id, category);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable("id") int id) {
        categories.delete(id);
    }
}
