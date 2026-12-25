package com.onlineshopping.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AddressDtos {
    private AddressDtos() {}

    public record AddressDto(
            Long id,
            String fullName,
            String phone,
            String addressLine,
            String city,
            String state,
            String postalCode,
            String country,
            String label,
            boolean defaultAddress
    ) {}

    public record AddressRequest(
            @NotBlank(message = "Recipient full name is required")
            @Size(max = 120)
            String fullName,

            @NotBlank(message = "Phone number is required")
            @Size(max = 30)
            String phone,

            @NotBlank(message = "Address line is required")
            @Size(max = 255)
            String addressLine,

            @NotBlank(message = "City is required")
            @Size(max = 100)
            String city,

            @NotBlank(message = "State is required")
            @Size(max = 100)
            String state,

            @NotBlank(message = "Postal code is required")
            @Size(max = 20)
            String postalCode,

            @Size(max = 80)
            String country,

            @Size(max = 40)
            String label,

            boolean defaultAddress
    ) {}
}
