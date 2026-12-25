package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.dto.AuthDtos;
import com.onlineshopping.entity.AccountStatus;
import com.onlineshopping.entity.OtpPurpose;
import com.onlineshopping.entity.Role;
import com.onlineshopping.entity.User;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.UserRepository;
import com.onlineshopping.security.JwtService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private static final String GENERIC_OTP_SENT_MESSAGE =
            "If this email address is valid, a 6-digit verification code has been sent.";

    private final OtpService otpService;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final EntityMapper mapper;

    public AuthService(
            OtpService otpService,
            UserRepository userRepository,
            JwtService jwtService,
            AppProperties appProperties,
            EntityMapper mapper
    ) {
        this.otpService = otpService;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
        this.mapper = mapper;
    }

    public AuthDtos.OtpDispatchResponse sendOtp(AuthDtos.SendOtpRequest request, String clientIp) {
        String normalizedEmail = OtpService.normalizeEmail(request.email());
        boolean exists = userRepository.existsByEmailIgnoreCase(normalizedEmail);
        OtpPurpose purpose = request.purpose() != null
                ? request.purpose()
                : (exists ? OtpPurpose.LOGIN : OtpPurpose.REGISTER);

        otpService.generateAndSendOtp(normalizedEmail, purpose, clientIp);
        return new AuthDtos.OtpDispatchResponse(
                GENERIC_OTP_SENT_MESSAGE,
                appProperties.otp().expirationSeconds(),
                appProperties.otp().resendCooldownSeconds()
        );
    }

    @Transactional
    public AuthDtos.AuthResponse verifyOtp(AuthDtos.VerifyOtpRequest request) {
        String normalizedEmail = OtpService.normalizeEmail(request.email());
        otpService.verifyOtp(normalizedEmail, request.otp());

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElseGet(() -> {
            User created = new User();
            created.setEmail(normalizedEmail);
            created.setFullName(resolveName(request.fullName(), normalizedEmail));
            created.setRole(Role.CUSTOMER);
            created.setAccountStatus(AccountStatus.ACTIVE);
            return created;
        });

        if (!user.isActive()) {
            throw new BadRequestException("This account has been deactivated. Please contact support.");
        }

        if (request.fullName() != null && !request.fullName().isBlank() &&
                (user.getFullName() == null || user.getFullName().isBlank())) {
            user.setFullName(request.fullName().trim());
        }
        user.setEmailVerified(true);
        user.setLastLoginAt(Instant.now());
        User saved = userRepository.save(user);

        String token = jwtService.generateToken(saved);
        return new AuthDtos.AuthResponse(
                "Email verified successfully. Welcome to " + appProperties.name() + "!",
                token,
                mapper.toUserProfile(saved)
        );
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        return mapper.toUserProfile(user);
    }

    @Transactional
    public AuthDtos.UserProfileResponse updateProfile(Long userId, AuthDtos.UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null && !request.phone().isBlank() ? request.phone().trim() : null);
        // Never allow role escalation via profile update
        return mapper.toUserProfile(userRepository.save(user));
    }

    private String resolveName(String fullName, String email) {
        if (fullName != null && !fullName.isBlank()) {
            return fullName.trim();
        }
        String local = email.substring(0, email.indexOf('@'));
        return local.isBlank() ? "Customer" : Character.toUpperCase(local.charAt(0)) + local.substring(1);
    }
}
