package com.onlineshopping.dto;

import com.onlineshopping.entity.AccountStatus;
import com.onlineshopping.entity.OtpPurpose;
import com.onlineshopping.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {
    private AuthDtos() {}

    public record SendOtpRequest(
            @NotBlank(message = "Email address is required")
            @Email(message = "Please enter a valid email address")
            @Size(max = 255)
            String email,

            @Size(max = 120, message = "Full name must not exceed 120 characters")
            String fullName,

            OtpPurpose purpose
    ) {}

    public record VerifyOtpRequest(
            @NotBlank(message = "Email address is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Verification code is required")
            @Pattern(regexp = "^\\d{6}$", message = "OTP must be a 6-digit numeric code")
            String otp,

            @Size(max = 120, message = "Full name must not exceed 120 characters")
            String fullName
    ) {}

    public record OtpDispatchResponse(
            String message,
            int expiresInSeconds,
            int resendCooldownSeconds
    ) {}

    public record UserProfileResponse(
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

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
            String fullName,

            @Size(max = 30, message = "Phone number must not exceed 30 characters")
            String phone
    ) {}

    public record AuthResponse(
            String message,
            String token,
            UserProfileResponse user
    ) {}
}
