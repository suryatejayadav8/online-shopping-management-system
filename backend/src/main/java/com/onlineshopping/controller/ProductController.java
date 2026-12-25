package com.onlineshopping.controller;

import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products", description = "Public product catalog, search, filtering, and sorting endpoints")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "List active products with optional category, price range, search, sort, and pagination")
    public ResponseEntity<CatalogDtos.ProductPageResponse> listProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "false") boolean featured,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(
                productService.listActiveProducts(categoryId, featured, minPrice, maxPrice, q, sort, page, size)
        );
    }

    @GetMapping("/search")
    @Operation(summary = "Search active products by keyword")
    public ResponseEntity<CatalogDtos.ProductPageResponse> searchProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(
                productService.listActiveProducts(categoryId, false, minPrice, maxPrice, q, sort, page, size)
        );
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "List active products belonging to a category")
    public ResponseEntity<CatalogDtos.ProductPageResponse> listByCategory(
            @PathVariable Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(
                productService.listActiveProducts(categoryId, false, minPrice, maxPrice, null, sort, page, size)
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get active product details by ID")
    public ResponseEntity<CatalogDtos.ProductDto> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getActiveProduct(id));
    }
}
