package com.onlineshopping.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String name,
        Admin admin,
        Jwt jwt,
        Otp otp,
        Email email,
        Upload upload,
        Cors cors
) {
    public record Admin(String email, String fullName) {}

    public record Jwt(
            String secret,
            long expirationMs,
            String cookieName,
            boolean cookieSecure,
            String cookieSameSite
    ) {}

    public record Otp(
            String hmacSecret,
            int expirationSeconds,
            int resendCooldownSeconds,
            int maxAttempts,
            int rateLimitWindowSeconds,
            int rateLimitMaxRequests
    ) {}

    public record Email(
            String mode,
            String from,
            String fromName,
            String resendApiKey
    ) {}

    public record Upload(String dir) {}

    public record Cors(List<String> allowedOrigins) {}
}
