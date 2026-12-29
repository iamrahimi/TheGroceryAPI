package com.iamsrahimi.thegroceryapi.service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.dao.DataIntegrityViolationException;

import com.iamsrahimi.thegroceryapi.models.Category;
import com.iamsrahimi.thegroceryapi.repository.CategoryRepository;
import org.springframework.stereotype.Service;


import java.util.List;

@Service
public class CategoryService
{
    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository)
    {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getById(int id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // IMPROVEMENT: Validate category name and description against database limits.
    private void validate(Category category) {
        if (category.getName() != null) category.setName(category.getName().strip());
        if (category.getDescription() != null &&
                category.getDescription().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 65535)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category description is too long");
        if (category.getName() == null || category.getName().isBlank() || category.getName().length() > 100)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Supply a name of 1 to 100 characters");
    }

    // NEW FEATURE: Add a category.
    public Category create(Category category) {
        validate(category);
        category.setCategoryId(0);
        return categoryRepository.save(category);
    }

    // NEW FEATURE: Rename or edit a category without changing product assignments.
    public Category update(int id, Category category) {
        Category existing = getById(id);
        validate(category);
        existing.setName(category.getName());
        existing.setDescription(category.getDescription());
        return categoryRepository.save(existing);
    }

    public void delete(int id) {
        Category category = getById(id);
        try {
            categoryRepository.delete(category);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category is still in use");
        }
    }
}
