package com.onlineshopping.controller;

import com.onlineshopping.dto.CartDtos;
import com.onlineshopping.security.AuthenticatedUser;
import com.onlineshopping.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@Tag(name = "Shopping Cart", description = "Persistent MySQL shopping cart endpoints")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get current user's shopping cart")
    public ResponseEntity<CartDtos.CartDto> getCart(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(cartService.getCart(principal.getId()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a product to the shopping cart")
    public ResponseEntity<CartDtos.CartDto> addItem(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CartDtos.AddCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.addItem(principal.getId(), request));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update quantity of a cart item")
    public ResponseEntity<CartDtos.CartDto> updateItem(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long itemId,
            @Valid @RequestBody CartDtos.UpdateCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.updateItemQuantity(principal.getId(), itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove a product from the shopping cart")
    public ResponseEntity<CartDtos.CartDto> removeItem(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long itemId
    ) {
        return ResponseEntity.ok(cartService.removeItem(principal.getId(), itemId));
    }

    @DeleteMapping
    @Operation(summary = "Clear all items from the shopping cart")
    public ResponseEntity<CartDtos.CartDto> clearCart(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(cartService.clearCart(principal.getId()));
    }
}
