package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Category;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    public ApiResponse<List<Category>> list() {
        return ApiResponse.ok(categoryRepository.findAll());
    }

    @PostMapping
    public ApiResponse<Category> create(@RequestBody Category req) {
        if (categoryRepository.existsByNameIgnoreCase(req.getName())) {
            throw new BusinessException("Category already exists");
        }
        req.setSlug(req.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        return ApiResponse.ok("Category created", categoryRepository.save(req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Category> update(@PathVariable UUID id, @RequestBody Category req) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (req.getName() != null) {
            cat.setName(req.getName());
            cat.setSlug(req.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        }
        if (req.getDescription() != null) cat.setDescription(req.getDescription());
        if (req.getColor() != null) cat.setColor(req.getColor());
        if (req.getIcon() != null) cat.setIcon(req.getIcon());
        return ApiResponse.ok("Category updated", categoryRepository.save(cat));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        categoryRepository.deleteById(id);
        return ApiResponse.ok("Category deleted", null);
    }
}
