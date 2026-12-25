package com.onlineshopping.controller;

import com.onlineshopping.dto.AddressDtos;
import com.onlineshopping.security.AuthenticatedUser;
import com.onlineshopping.service.AddressService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@Tag(name = "Addresses", description = "Customer delivery address management")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @GetMapping
    @Operation(summary = "List current customer's saved delivery addresses")
    public ResponseEntity<List<AddressDtos.AddressDto>> listAddresses(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(addressService.listAddresses(principal.getId()));
    }

    @PostMapping
    @Operation(summary = "Create a new delivery address")
    public ResponseEntity<AddressDtos.AddressDto> createAddress(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody AddressDtos.AddressRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(addressService.createAddress(principal.getId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing delivery address")
    public ResponseEntity<AddressDtos.AddressDto> updateAddress(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long id,
            @Valid @RequestBody AddressDtos.AddressRequest request
    ) {
        return ResponseEntity.ok(addressService.updateAddress(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a saved delivery address")
    public ResponseEntity<Void> deleteAddress(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable Long id
    ) {
        addressService.deleteAddress(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
