package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.entity.OtpPurpose;
import com.onlineshopping.entity.OtpVerification;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.TooManyRequestsException;
import com.onlineshopping.repository.OtpVerificationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OtpServiceTest {

    @Mock
    private OtpVerificationRepository otpRepository;

    @Mock
    private EmailService emailService;

    private OtpService otpService;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties(
                "ELECTROHUB",
                new AppProperties.Admin("admin@novamart.test", "Admin"),
                new AppProperties.Jwt("jwt-secret-key-minimum-length", 86400000L, "novamart_auth", false, "Lax"),
                new AppProperties.Otp("otp-hmac-secret-test-key", 300, 60, 5, 900, 5),
                new AppProperties.Email("local", "noreply@novamart.test", "ELECTROHUB", ""),
                new AppProperties.Upload("uploads"),
                new AppProperties.Cors(List.of("http://localhost:5174"))
        );
        otpService = new OtpService(otpRepository, emailService, props);
    }

    @Test
    void generateSixDigitOtp_producesValidSixDigits() {
        for (int i = 0; i < 50; i++) {
            String otp = otpService.generateSixDigitOtp();
            assertThat(otp).matches("^\\d{6}$");
        }
    }

    @Test
    void generateAndSendOtp_storesHashNeverPlaintext_andSendsEmail() {
        when(otpRepository.findTopByEmailIgnoreCaseOrderByCreatedAtDesc("user@example.com"))
                .thenReturn(Optional.empty());
        when(otpRepository.countByEmailIgnoreCaseAndCreatedAtAfter(eq("user@example.com"), any()))
                .thenReturn(0L);
        when(otpRepository.countByRequestIpAndCreatedAtAfter(eq("127.0.0.1"), any()))
                .thenReturn(0L);

        otpService.generateAndSendOtp("USER@Example.com", OtpPurpose.REGISTER, "127.0.0.1");

        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendOtpEmail(eq("user@example.com"), otpCaptor.capture(), eq(5));
        String sentOtp = otpCaptor.getValue();
        assertThat(sentOtp).matches("^\\d{6}$");

        ArgumentCaptor<OtpVerification> entityCaptor = ArgumentCaptor.forClass(OtpVerification.class);
        verify(otpRepository).save(entityCaptor.capture());
        OtpVerification saved = entityCaptor.getValue();
        assertThat(saved.getOtpHash()).isNotEqualTo(sentOtp);
        assertThat(saved.getOtpHash()).hasSize(64);
        assertThat(saved.getPurpose()).isEqualTo(OtpPurpose.REGISTER);
        assertThat(saved.isUsed()).isFalse();
    }

    @Test
    void generateAndSendOtp_enforcesResendCooldown() {
        OtpVerification recent = new OtpVerification();
        recent.setUsed(false);
        recent.setCooldownUntil(Instant.now().plusSeconds(45));
        when(otpRepository.findTopByEmailIgnoreCaseOrderByCreatedAtDesc("user@example.com"))
                .thenReturn(Optional.of(recent));

        assertThatThrownBy(() -> otpService.generateAndSendOtp("user@example.com", OtpPurpose.LOGIN, "127.0.0.1"))
                .isInstanceOf(TooManyRequestsException.class)
                .hasMessageContaining("wait");

        verify(emailService, never()).sendOtpEmail(any(), any(), anyInt());
    }

    @Test
    void verifyOtp_succeedsOnce_andBlocksReuse() {
        String email = "customer@example.com";
        String otp = "482910";
        OtpVerification record = new OtpVerification();
        record.setEmail(email);
        record.setOtpHash(otpService.hashOtp(email, otp));
        record.setExpiresAt(Instant.now().plusSeconds(120));
        record.setMaxAttempts(5);
        record.setAttempts(0);
        record.setUsed(false);

        when(otpRepository.findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(record))
                .thenReturn(Optional.empty());

        otpService.verifyOtp(email, otp);
        assertThat(record.isUsed()).isTrue();

        assertThatThrownBy(() -> otpService.verifyOtp(email, otp))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid or expired");
    }

    @Test
    void verifyOtp_rejectsExpiredCode() {
        String email = "customer@example.com";
        OtpVerification record = new OtpVerification();
        record.setEmail(email);
        record.setOtpHash(otpService.hashOtp(email, "123456"));
        record.setExpiresAt(Instant.now().minusSeconds(10));
        record.setMaxAttempts(5);
        record.setUsed(false);

        when(otpRepository.findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(record));

        assertThatThrownBy(() -> otpService.verifyOtp(email, "123456"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("expired");
        assertThat(record.isUsed()).isTrue();
    }

    @Test
    void verifyOtp_locksAfterFiveFailedAttempts() {
        String email = "customer@example.com";
        OtpVerification record = new OtpVerification();
        record.setEmail(email);
        record.setOtpHash(otpService.hashOtp(email, "999999"));
        record.setExpiresAt(Instant.now().plusSeconds(180));
        record.setMaxAttempts(5);
        record.setAttempts(4);
        record.setUsed(false);

        when(otpRepository.findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(record));

        assertThatThrownBy(() -> otpService.verifyOtp(email, "000000"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Maximum verification attempts exceeded");
        assertThat(record.getAttempts()).isEqualTo(5);
        assertThat(record.isUsed()).isTrue();
    }
}
