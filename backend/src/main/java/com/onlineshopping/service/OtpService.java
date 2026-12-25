package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.entity.OtpPurpose;
import com.onlineshopping.entity.OtpVerification;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.TooManyRequestsException;
import com.onlineshopping.repository.OtpVerificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class OtpService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final OtpVerificationRepository otpRepository;
    private final EmailService emailService;
    private final AppProperties appProperties;

    public OtpService(
            OtpVerificationRepository otpRepository,
            EmailService emailService,
            AppProperties appProperties
    ) {
        this.otpRepository = otpRepository;
        this.emailService = emailService;
        this.appProperties = appProperties;
    }

    @Transactional
    public void generateAndSendOtp(String rawEmail, OtpPurpose purpose, String requestIp) {
        String email = normalizeEmail(rawEmail);
        Instant now = Instant.now();
        AppProperties.Otp cfg = appProperties.otp();

        Optional<OtpVerification> latestOpt = otpRepository.findTopByEmailIgnoreCaseOrderByCreatedAtDesc(email);
        if (latestOpt.isPresent()) {
            OtpVerification latest = latestOpt.get();
            if (!latest.isUsed() && latest.getCooldownUntil().isAfter(now)) {
                long remaining = Math.max(1L, Duration.between(now, latest.getCooldownUntil()).getSeconds());
                throw new TooManyRequestsException(
                        "Please wait " + remaining + " seconds before requesting another verification code.",
                        remaining
                );
            }
        }

        Instant windowStart = now.minusSeconds(cfg.rateLimitWindowSeconds());
        long emailRequests = otpRepository.countByEmailIgnoreCaseAndCreatedAtAfter(email, windowStart);
        if (emailRequests >= cfg.rateLimitMaxRequests()) {
            throw new TooManyRequestsException(
                    "Too many OTP requests for this email. Please try again later.",
                    cfg.rateLimitWindowSeconds()
            );
        }

        if (requestIp != null && !requestIp.isBlank()) {
            long ipRequests = otpRepository.countByRequestIpAndCreatedAtAfter(requestIp, windowStart);
            if (ipRequests >= cfg.rateLimitMaxRequests() * 3L) {
                throw new TooManyRequestsException(
                        "Too many OTP requests from this network. Please try again later.",
                        cfg.rateLimitWindowSeconds()
                );
            }
        }

        otpRepository.invalidateActiveOtpsForEmail(email);

        String otpCode = generateSixDigitOtp();
        String otpHash = hashOtp(email, otpCode);

        OtpVerification record = new OtpVerification();
        record.setEmail(email);
        record.setOtpHash(otpHash);
        record.setPurpose(purpose != null ? purpose : OtpPurpose.LOGIN);
        record.setLastSentAt(now);
        record.setExpiresAt(now.plusSeconds(cfg.expirationSeconds()));
        record.setCooldownUntil(now.plusSeconds(cfg.resendCooldownSeconds()));
        record.setAttempts(0);
        record.setMaxAttempts(cfg.maxAttempts());
        record.setUsed(false);
        record.setRequestIp(requestIp);
        otpRepository.save(record);

        int expiryMinutes = Math.max(1, cfg.expirationSeconds() / 60);
        emailService.sendOtpEmail(email, otpCode, expiryMinutes);
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public void verifyOtp(String rawEmail, String rawOtp) {
        String email = normalizeEmail(rawEmail);
        String otp = rawOtp == null ? "" : rawOtp.trim();
        Instant now = Instant.now();

        OtpVerification verification = otpRepository
                .findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired verification code."));

        if (verification.getExpiresAt().isBefore(now)) {
            verification.setUsed(true);
            otpRepository.save(verification);
            throw new BadRequestException("Your verification code has expired. Please request a new code.");
        }

        if (verification.getAttempts() >= verification.getMaxAttempts()) {
            verification.setUsed(true);
            otpRepository.save(verification);
            throw new BadRequestException("Maximum verification attempts exceeded. Please request a new code.");
        }

        String candidateHash = hashOtp(email, otp);
        boolean matches = MessageDigest.isEqual(
                candidateHash.getBytes(StandardCharsets.UTF_8),
                verification.getOtpHash().getBytes(StandardCharsets.UTF_8)
        );

        if (!matches) {
            int updatedAttempts = verification.getAttempts() + 1;
            verification.setAttempts(updatedAttempts);
            if (updatedAttempts >= verification.getMaxAttempts()) {
                verification.setUsed(true);
            }
            otpRepository.save(verification);

            int remaining = Math.max(0, verification.getMaxAttempts() - updatedAttempts);
            if (remaining == 0) {
                throw new BadRequestException("Maximum verification attempts exceeded. Please request a new code.");
            }
            throw new BadRequestException("Incorrect verification code. " + remaining + " attempt(s) remaining.");
        }

        verification.setUsed(true);
        otpRepository.save(verification);
    }

    public String generateSixDigitOtp() {
        int code = SECURE_RANDOM.nextInt(1_000_000);
        return String.format("%06d", code);
    }

    public String hashOtp(String email, String otp) {
        String secret = appProperties.otp().hmacSecret();
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("OTP_HMAC_SECRET must be configured.");
        }
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            SecretKeySpec keySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_ALGORITHM);
            mac.init(keySpec);
            byte[] digest = mac.doFinal((email + ":" + otp).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException | InvalidKeyException ex) {
            throw new IllegalStateException("Unable to compute OTP HMAC", ex);
        }
    }

    public static String normalizeEmail(String email) {
        if (email == null) {
            throw new BadRequestException("Email address is required.");
        }
        return email.trim().toLowerCase();
    }
}
