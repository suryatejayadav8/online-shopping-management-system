package com.onlineshopping.controller;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.dto.AuthDtos;
import com.onlineshopping.security.AuthenticatedUser;
import com.onlineshopping.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Email OTP registration, login, session management, and profile endpoints")
public class AuthController {

    private final AuthService authService;
    private final AppProperties appProperties;

    public AuthController(AuthService authService, AppProperties appProperties) {
        this.authService = authService;
        this.appProperties = appProperties;
    }

    @PostMapping("/send-otp")
    @Operation(summary = "Send a 6-digit OTP to user email")
    public ResponseEntity<AuthDtos.OtpDispatchResponse> sendOtp(
            @Valid @RequestBody AuthDtos.SendOtpRequest request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = resolveClientIp(httpRequest);
        return ResponseEntity.ok(authService.sendOtp(request, clientIp));
    }

    @PostMapping("/resend-otp")
    @Operation(summary = "Resend a 6-digit OTP respecting the 60-second cooldown")
    public ResponseEntity<AuthDtos.OtpDispatchResponse> resendOtp(
            @Valid @RequestBody AuthDtos.SendOtpRequest request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = resolveClientIp(httpRequest);
        return ResponseEntity.ok(authService.sendOtp(request, clientIp));
    }

    @PostMapping("/verify-otp")
    @Operation(summary = "Verify 6-digit OTP, authenticate user, and issue JWT cookie")
    public ResponseEntity<AuthDtos.AuthResponse> verifyOtp(
            @Valid @RequestBody AuthDtos.VerifyOtpRequest request,
            HttpServletResponse response
    ) {
        AuthDtos.AuthResponse authResponse = authService.verifyOtp(request);
        ResponseCookie cookie = ResponseCookie.from(appProperties.jwt().cookieName(), authResponse.token())
                .httpOnly(true)
                .secure(appProperties.jwt().cookieSecure())
                .sameSite(appProperties.jwt().cookieSameSite())
                .path("/")
                .maxAge(Duration.ofMillis(appProperties.jwt().expirationMs()))
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/logout")
    @Operation(summary = "Clear authentication cookie and log out")
    public ResponseEntity<Map<String, String>> logout(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(appProperties.jwt().cookieName(), "")
                .httpOnly(true)
                .secure(appProperties.jwt().cookieSecure())
                .sameSite(appProperties.jwt().cookieSameSite())
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user profile")
    public ResponseEntity<AuthDtos.UserProfileResponse> me(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(authService.getProfile(principal.getId()));
    }

    @PutMapping("/me")
    @Operation(summary = "Update current user profile (name and phone)")
    public ResponseEntity<AuthDtos.UserProfileResponse> updateProfile(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody AuthDtos.UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(authService.updateProfile(principal.getId(), request));
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
