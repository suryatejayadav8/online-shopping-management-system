package com.onlineshopping.controller;

import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Categories", description = "Public product categories")
public class CategoryController {

    private final ProductService productService;

    public CategoryController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "List all categories ordered alphabetically")
    public ResponseEntity<List<CatalogDtos.CategoryDto>> listCategories() {
        return ResponseEntity.ok(productService.listCategories());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a category by ID")
    public ResponseEntity<CatalogDtos.CategoryDto> getCategory(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getCategory(id));
    }
}
