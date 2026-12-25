package com.onlineshopping.dto;

import com.onlineshopping.entity.OrderStatus;
import com.onlineshopping.entity.PaymentMethod;
import com.onlineshopping.entity.PaymentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {}

    public record PlaceOrderRequest(
            Long addressId,

            @Valid
            AddressDtos.AddressRequest newAddress,

            PaymentMethod paymentMethod,

            @Size(max = 500)
            String notes
    ) {}

    public record OrderItemDto(
            Long id,
            Long productId,
            String productName,
            String productSku,
            String productImage,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal subtotal
    ) {}

    public record OrderDto(
            Long id,
            String orderNumber,
            Long customerId,
            String customerEmail,
            String customerName,
            String shippingName,
            String shippingPhone,
            String shippingAddress,
            String shippingCity,
            String shippingState,
            String shippingPostalCode,
            String shippingCountry,
            BigDecimal subtotalAmount,
            BigDecimal discountAmount,
            BigDecimal shippingAmount,
            BigDecimal totalAmount,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus,
            OrderStatus orderStatus,
            String notes,
            List<OrderItemDto> items,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull(message = "Order status is required")
            OrderStatus orderStatus
    ) {}
}
