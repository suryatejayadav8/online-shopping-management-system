package com.onlineshopping.dto;

import com.onlineshopping.entity.AccountStatus;
import com.onlineshopping.entity.Role;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AdminDtos {
    private AdminDtos() {}

    public record AdminDashboardStatsDto(
            long totalCustomers,
            long totalProducts,
            long activeProducts,
            long totalOrders,
            BigDecimal completedRevenue,
            BigDecimal pipelineRevenue,
            long pendingOrders,
            Map<String, Long> ordersByStatus,
            List<CatalogDtos.ProductDto> lowStockProducts,
            List<OrderDtos.OrderDto> recentOrders
    ) {}

    public record AdminCustomerDto(
            Long id,
            String email,
            String fullName,
            String phone,
            Role role,
            AccountStatus accountStatus,
            boolean emailVerified,
            Instant createdAt,
            Instant lastLoginAt
    ) {}

    public record UpdateCustomerStatusRequest(
            @NotNull(message = "Account status is required")
            AccountStatus accountStatus
    ) {}
}
