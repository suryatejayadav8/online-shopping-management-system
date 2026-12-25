package com.onlineshopping.controller;

import com.onlineshopping.dto.OrderDtos;
import com.onlineshopping.security.AuthenticatedUser;
import com.onlineshopping.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Customer checkout, order history, tracking, and cancellation")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @Operation(summary = "Place a new order from the current user's cart")
    public ResponseEntity<OrderDtos.OrderDto> placeOrder(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody OrderDtos.PlaceOrderRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(principal.getId(), request));
    }

    @GetMapping
    @Operation(summary = "List all orders placed by the current user")
    public ResponseEntity<List<OrderDtos.OrderDto>> listMyOrders(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(orderService.listMyOrders(principal.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get details and tracking status of a specific order")
    public ResponseEntity<OrderDtos.OrderDto> getOrder(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(orderService.getMyOrder(principal.getId(), id));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel an eligible order and restore product inventory")
    public ResponseEntity<OrderDtos.OrderDto> cancelOrder(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(orderService.cancelMyOrder(principal.getId(), id));
    }
}
