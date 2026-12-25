package com.onlineshopping.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public final class CatalogDtos {
    private CatalogDtos() {}

    public record CategoryDto(
            Long id,
            String name,
            String description,
            String imageUrl,
            Instant createdAt
    ) {}

    public record CategoryRequest(
            @NotBlank(message = "Category name is required")
            @Size(min = 2, max = 100, message = "Category name must be between 2 and 100 characters")
            String name,

            @Size(max = 500, message = "Description must not exceed 500 characters")
            String description,

            @Size(max = 500, message = "Image URL must not exceed 500 characters")
            String imageUrl
    ) {}

    public record ProductDto(
            Long id,
            Long categoryId,
            String categoryName,
            String name,
            String sku,
            String brand,
            String description,
            BigDecimal originalPrice,
            BigDecimal discountPercentage,
            BigDecimal effectivePrice,
            int stockQuantity,
            BigDecimal rating,
            int reviewCount,
            String imageUrl,
            boolean featured,
            boolean active,
            Instant createdAt
    ) {}

    public record ProductRequest(
            @NotNull(message = "Category is required")
            Long categoryId,

            @NotBlank(message = "Product name is required")
            @Size(min = 2, max = 200, message = "Product name must be between 2 and 200 characters")
            String name,

            @NotBlank(message = "SKU is required")
            @Size(min = 2, max = 64, message = "SKU must be between 2 and 64 characters")
            String sku,

            @Size(max = 100)
            String brand,

            @NotBlank(message = "Description is required")
            String description,

            @NotNull(message = "Price is required")
            @DecimalMin(value = "0.01", message = "Price must be greater than zero")
            BigDecimal price,

            @DecimalMin(value = "0.00", message = "Discount cannot be negative")
            @DecimalMax(value = "90.00", message = "Discount cannot exceed 90%")
            BigDecimal discountPercentage,

            @Min(value = 0, message = "Stock quantity cannot be negative")
            int stockQuantity,

            @DecimalMin(value = "0.00")
            @DecimalMax(value = "5.00")
            BigDecimal rating,

            @NotBlank(message = "Image URL is required")
            @Size(max = 600)
            String imageUrl,

            boolean featured,
            boolean active
    ) {}

    public record ProductPageResponse(
            java.util.List<ProductDto> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}
}
