package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.Category;
import com.iamsrahimi.thegroceryapi.repository.CategoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {
    @Mock CategoryRepository categories;
    @InjectMocks CategoryService service;

    @Test
    void blankCategoryNameReturns400() {
        Category input = new Category(0, "  ", "Seasonal");
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.create(input));
        assertEquals(400, ex.getStatusCode().value());
        verifyNoInteractions(categories);
    }

    @Test
    void renameKeepsOriginalCategoryId() {
        Category saved = new Category(3, "Fruit", "Old description");
        when(categories.findById(3)).thenReturn(Optional.of(saved));
        service.update(3, new Category(99, " Fresh fruit ", "Seasonal"));
        verify(categories).save(saved);
        assertEquals(3, saved.getCategoryId());
        assertEquals("Fresh fruit", saved.getName());
        assertEquals("Seasonal", saved.getDescription());
    }
}
