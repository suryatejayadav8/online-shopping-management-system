package com.onlineshopping.service;

import com.onlineshopping.dto.AdminDtos;
import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.dto.OrderDtos;
import com.onlineshopping.entity.*;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.OrderRepository;
import com.onlineshopping.repository.ProductRepository;
import com.onlineshopping.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final EntityMapper mapper;

    public AdminService(
            UserRepository userRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            EntityMapper mapper
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public AdminDtos.AdminDashboardStatsDto getDashboardStats() {
        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByActiveTrue();
        long totalOrders = orderRepository.count();
        BigDecimal completedRevenue = orderRepository.sumRevenueByStatus(OrderStatus.DELIVERED);
        BigDecimal pipelineRevenue = orderRepository.sumRevenueExcluding(OrderStatus.CANCELLED);

        Map<String, Long> ordersByStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            ordersByStatus.put(status.name(), orderRepository.countByOrderStatus(status));
        }

        long pendingOrders = ordersByStatus.getOrDefault(OrderStatus.PLACED.name(), 0L)
                + ordersByStatus.getOrDefault(OrderStatus.CONFIRMED.name(), 0L)
                + ordersByStatus.getOrDefault(OrderStatus.PACKED.name(), 0L);

        List<CatalogDtos.ProductDto> lowStockProducts = productRepository.findLowStockProducts(LOW_STOCK_THRESHOLD)
                .stream()
                .map(mapper::toProductDto)
                .toList();

        List<OrderDtos.OrderDto> recentOrders = orderRepository.findAllWithItemsAndUserOrderByCreatedAtDesc()
                .stream()
                .limit(8)
                .map(mapper::toOrderDto)
                .toList();

        return new AdminDtos.AdminDashboardStatsDto(
                totalCustomers,
                totalProducts,
                activeProducts,
                totalOrders,
                completedRevenue,
                pipelineRevenue,
                pendingOrders,
                ordersByStatus,
                lowStockProducts,
                recentOrders
        );
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminCustomerDto> listCustomers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .map(mapper::toAdminCustomer)
                .toList();
    }

    @Transactional
    public AdminDtos.AdminCustomerDto updateCustomerStatus(Long adminId, Long customerId, AccountStatus newStatus) {
        if (adminId.equals(customerId)) {
            throw new BadRequestException("You cannot modify your own account status.");
        }
        User user = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be deactivated here.");
        }
        user.setAccountStatus(newStatus);
        return mapper.toAdminCustomer(userRepository.save(user));
    }
}
