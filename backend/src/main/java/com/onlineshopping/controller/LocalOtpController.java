package com.onlineshopping.controller;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.service.LocalEmailOutbox;
import com.onlineshopping.service.OtpService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/dev")
@Profile("dev & !prod")
@ConditionalOnProperty(name = "app.email.mode", havingValue = "local")
@Validated
public class LocalOtpController {

    public record LocalOtpResponse(String otp, Instant sentAt) {}

    private final LocalEmailOutbox localEmailOutbox;
    private final AppProperties appProperties;

    public LocalOtpController(LocalEmailOutbox localEmailOutbox, AppProperties appProperties) {
        this.localEmailOutbox = localEmailOutbox;
        this.appProperties = appProperties;
    }

    @GetMapping("/otp")
    public ResponseEntity<LocalOtpResponse> getLatestLocalOtp(
            @RequestParam @NotBlank(message = "Email address is required") @Email(message = "Please enter a valid email address") String email
    ) {
        String mode = appProperties.email() != null && appProperties.email().mode() != null
                ? appProperties.email().mode().trim()
                : "";
        if (!"local".equalsIgnoreCase(mode)) {
            throw new ResourceNotFoundException("Development OTP retrieval is disabled.");
        }

        String normalizedEmail = OtpService.normalizeEmail(email);
        LocalEmailOutbox.SentOtpEmail latest = localEmailOutbox.getLatestFor(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("No local OTP found for this email address."));

        return ResponseEntity.ok(new LocalOtpResponse(latest.otp(), latest.sentAt()));
    }
}
