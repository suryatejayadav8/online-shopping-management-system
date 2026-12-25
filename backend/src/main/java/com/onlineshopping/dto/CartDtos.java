package com.onlineshopping.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {
    private CartDtos() {}

    public record CartItemDto(
            Long id,
            Long productId,
            String productName,
            String brand,
            String imageUrl,
            BigDecimal originalPrice,
            BigDecimal discountPercentage,
            BigDecimal unitPrice,
            int quantity,
            int availableStock,
            BigDecimal lineTotal
    ) {}

    public record CartDto(
            Long id,
            List<CartItemDto> items,
            int totalItems,
            BigDecimal subtotalAmount,
            BigDecimal discountAmount,
            BigDecimal shippingAmount,
            BigDecimal totalAmount
    ) {}

    public record AddCartItemRequest(
            @NotNull(message = "Product ID is required")
            Long productId,

            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 50, message = "Maximum 50 units allowed per item")
            int quantity
    ) {}

    public record UpdateCartItemRequest(
            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 50, message = "Maximum 50 units allowed per item")
            int quantity
    ) {}
}
