package com.onlineshopping.controller;

import com.onlineshopping.dto.AdminDtos;
import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.dto.OrderDtos;
import com.onlineshopping.security.AuthenticatedUser;
import com.onlineshopping.service.AdminService;
import com.onlineshopping.service.OrderService;
import com.onlineshopping.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Management", description = "Role-restricted administrator dashboard, products, categories, orders, and customers")
public class AdminController {

    private final AdminService adminService;
    private final ProductService productService;
    private final OrderService orderService;

    public AdminController(
            AdminService adminService,
            ProductService productService,
            OrderService orderService
    ) {
        this.adminService = adminService;
        this.productService = productService;
        this.orderService = orderService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard statistics, low stock alerts, and recent orders")
    public ResponseEntity<AdminDtos.AdminDashboardStatsDto> dashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/products")
    @Operation(summary = "List all products including inactive items")
    public ResponseEntity<List<CatalogDtos.ProductDto>> listProducts() {
        return ResponseEntity.ok(productService.listAllProductsAdmin());
    }

    @PostMapping("/products")
    @Operation(summary = "Create a new product")
    public ResponseEntity<CatalogDtos.ProductDto> createProduct(@Valid @RequestBody CatalogDtos.ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    @Operation(summary = "Update an existing product")
    public ResponseEntity<CatalogDtos.ProductDto> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody CatalogDtos.ProductRequest request
    ) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/products/{id}")
    @Operation(summary = "Deactivate (soft-delete) a product")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/products/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload and attach a product image (JPEG, PNG, WebP up to 5MB)")
    public ResponseEntity<CatalogDtos.ProductDto> uploadProductImage(
            @PathVariable Long id,
            @RequestPart("file") MultipartFile file
    ) {
        return ResponseEntity.ok(productService.uploadProductImage(id, file));
    }

    @GetMapping("/categories")
    @Operation(summary = "List all categories")
    public ResponseEntity<List<CatalogDtos.CategoryDto>> listCategories() {
        return ResponseEntity.ok(productService.listCategories());
    }

    @PostMapping("/categories")
    @Operation(summary = "Create a new category")
    public ResponseEntity<CatalogDtos.CategoryDto> createCategory(@Valid @RequestBody CatalogDtos.CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createCategory(request));
    }

    @PutMapping("/categories/{id}")
    @Operation(summary = "Update an existing category")
    public ResponseEntity<CatalogDtos.CategoryDto> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CatalogDtos.CategoryRequest request
    ) {
        return ResponseEntity.ok(productService.updateCategory(id, request));
    }

    @DeleteMapping("/categories/{id}")
    @Operation(summary = "Delete an empty category")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        productService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/orders")
    @Operation(summary = "List all customer orders")
    public ResponseEntity<List<OrderDtos.OrderDto>> listOrders() {
        return ResponseEntity.ok(orderService.listAllOrdersAdmin());
    }

    @PutMapping("/orders/{id}/status")
    @Operation(summary = "Update an order's fulfillment status")
    public ResponseEntity<OrderDtos.OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(orderService.updateOrderStatusAdmin(id, request.orderStatus()));
    }

    @GetMapping("/customers")
    @Operation(summary = "List registered customer accounts")
    public ResponseEntity<List<AdminDtos.AdminCustomerDto>> listCustomers() {
        return ResponseEntity.ok(adminService.listCustomers());
    }

    @PutMapping("/customers/{id}/status")
    @Operation(summary = "Activate or deactivate a customer account")
    public ResponseEntity<AdminDtos.AdminCustomerDto> updateCustomerStatus(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateCustomerStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateCustomerStatus(principal.getId(), id, request.accountStatus()));
    }
}
