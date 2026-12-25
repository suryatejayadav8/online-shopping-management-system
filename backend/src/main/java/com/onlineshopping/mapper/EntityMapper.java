package com.onlineshopping.mapper;

import com.onlineshopping.dto.*;
import com.onlineshopping.entity.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class EntityMapper {

    public AuthDtos.UserProfileResponse toUserProfile(User user) {
        return new AuthDtos.UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus(),
                user.isEmailVerified(),
                user.getCreatedAt(),
                user.getLastLoginAt()
        );
    }

    public AdminDtos.AdminCustomerDto toAdminCustomer(User user) {
        return new AdminDtos.AdminCustomerDto(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus(),
                user.isEmailVerified(),
                user.getCreatedAt(),
                user.getLastLoginAt()
        );
    }

    public CatalogDtos.CategoryDto toCategoryDto(Category category) {
        return new CatalogDtos.CategoryDto(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getImageUrl(),
                category.getCreatedAt()
        );
    }

    public CatalogDtos.ProductDto toProductDto(Product product) {
        return new CatalogDtos.ProductDto(
                product.getId(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getName(),
                product.getSku(),
                product.getBrand(),
                product.getDescription(),
                product.getPrice(),
                product.getDiscountPercentage(),
                product.getEffectivePrice(),
                product.getStockQuantity(),
                product.getRating(),
                product.getReviewCount(),
                product.getImageUrl(),
                product.isFeatured(),
                product.isActive(),
                product.getCreatedAt()
        );
    }

    public AddressDtos.AddressDto toAddressDto(Address address) {
        return new AddressDtos.AddressDto(
                address.getId(),
                address.getFullName(),
                address.getPhone(),
                address.getAddressLine(),
                address.getCity(),
                address.getState(),
                address.getPostalCode(),
                address.getCountry(),
                address.getLabel(),
                address.isDefaultAddress()
        );
    }

    public OrderDtos.OrderDto toOrderDto(Order order) {
        return new OrderDtos.OrderDto(
                order.getId(),
                order.getOrderNumber(),
                order.getUser().getId(),
                order.getUser().getEmail(),
                order.getUser().getFullName(),
                order.getShippingName(),
                order.getShippingPhone(),
                order.getShippingAddress(),
                order.getShippingCity(),
                order.getShippingState(),
                order.getShippingPostalCode(),
                order.getShippingCountry(),
                order.getSubtotalAmount(),
                order.getDiscountAmount(),
                order.getShippingAmount(),
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getOrderStatus(),
                order.getNotes(),
                order.getItems().stream()
                        .map(item -> new OrderDtos.OrderItemDto(
                                item.getId(),
                                item.getProduct().getId(),
                                item.getProductName(),
                                item.getProductSku(),
                                item.getProductImage(),
                                item.getQuantity(),
                                item.getUnitPrice(),
                                item.getSubtotal()
                        ))
                        .toList(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    public CartDtos.CartItemDto toCartItemDto(CartItem item) {
        Product product = item.getProduct();
        BigDecimal unitPrice = product.getEffectivePrice();
        BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
        return new CartDtos.CartItemDto(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getImageUrl(),
                product.getPrice(),
                product.getDiscountPercentage(),
                unitPrice,
                item.getQuantity(),
                product.getStockQuantity(),
                lineTotal
        );
    }
}
