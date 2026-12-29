package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.Product;
import com.iamsrahimi.thegroceryapi.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.iamsrahimi.thegroceryapi.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;


import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService
{
    private final ProductRepository productRepository;

    private final CategoryRepository categories;

    public ProductService(ProductRepository productRepository, CategoryRepository categories)
    {
        this.productRepository = productRepository;
        this.categories = categories;
    }

    public List<Product> search(Integer categoryId, BigDecimal minPrice, BigDecimal maxPrice, String subCategory)
    {
        List<Product> products = categoryId != null
                ? productRepository.findByCategoryId(categoryId)
                : productRepository.findAll();

        return products.stream()
                       .filter(p -> minPrice == null || p.getPrice().compareTo(minPrice) >= 0)
                       .filter(p -> maxPrice == null || p.getPrice().compareTo(maxPrice) <= 0)
                       .filter(p -> subCategory == null || subCategory.equalsIgnoreCase(p.getSubCategory()))
                       .toList();
    }

    public List<Product> listByCategoryId(int categoryId)
    {
        return productRepository.findByCategoryId(categoryId);
    }

    public Product getById(int productId)
    {
        return productRepository.findById(productId).orElse(null);
    }

    // IMPROVEMENT: Validate product fields, stock, price and category before saving.
    private void validate(Product product) {
        BigDecimal price = product.getPrice();
        if (product.getName() == null || product.getName().isBlank() || product.getName().length() > 100
                || price == null || price.signum() < 0 || price.stripTrailingZeros().scale() > 2
                || price.compareTo(new BigDecimal("99999999.99")) > 0 || product.getStock() < 0
                || (product.getSubCategory() != null && product.getSubCategory().length() > 20)
                || (product.getImageUrl() != null && product.getImageUrl().length() > 200)
                || (product.getDescription() != null && product.getDescription().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 65535)
                || !categories.existsById(product.getCategoryId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product details");
        }
        product.setName(product.getName().trim());
    }

    // NEW FEATURE: Create a product with a generated ID.
    public Product create(Product product)
    {
        validate(product);
        product.setProductId(0);
        return productRepository.save(product);
    }

    // NEW FEATURE: Update existing product fields without replacing its identity.
    public Product update(int productId, Product product)
    {
        validate(product);
        Product existing = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        existing.setName(product.getName());
        existing.setStock(product.getStock());
        existing.setPrice(product.getPrice());
        existing.setCategoryId(product.getCategoryId());
        existing.setDescription(product.getDescription());
        existing.setSubCategory(product.getSubCategory());
        existing.setFeatured(product.isFeatured());
        existing.setImageUrl(product.getImageUrl());
        return productRepository.save(existing);
    }

    // BUG FIX: Flush deletion so database reference conflicts can be handled by the controller.
    @Transactional
    public void delete(int productId)
    {
        productRepository.deleteById(productId);
        productRepository.flush();
    }
}
