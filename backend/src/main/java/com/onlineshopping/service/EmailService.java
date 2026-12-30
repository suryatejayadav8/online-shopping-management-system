package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final AppProperties appProperties;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final EmailTemplateBuilder templateBuilder;
    private final LocalEmailOutbox localOutbox;
    private final RestClient restClient;

    public EmailService(
            AppProperties appProperties,
            ObjectProvider<JavaMailSender> mailSenderProvider,
            EmailTemplateBuilder templateBuilder,
            LocalEmailOutbox localOutbox
    ) {
        this.appProperties = appProperties;
        this.mailSenderProvider = mailSenderProvider;
        this.templateBuilder = templateBuilder;
        this.localOutbox = localOutbox;
        this.restClient = RestClient.builder().build();
    }

    public void sendOtpEmail(String recipientEmail, String otp, int expiryMinutes) {
        String appName = appProperties.name() != null ? appProperties.name() : "ELECTROHUB";
        String subject = appName + " — Your 6-digit login verification code";
        String html = templateBuilder.buildOtpEmailHtml(appName, recipientEmail, otp, expiryMinutes);
        String mode = appProperties.email() != null && appProperties.email().mode() != null
                ? appProperties.email().mode().trim().toLowerCase()
                : "local";

        switch (mode) {
            case "smtp" -> sendViaSmtp(recipientEmail, subject, html);
            case "resend" -> sendViaResend(recipientEmail, subject, html);
            case "local" -> {
                localOutbox.record(new LocalEmailOutbox.SentOtpEmail(
                        recipientEmail, subject, html, otp, Instant.now()
                ));
                log.info("OTP email captured in local test outbox (recipient={})", maskEmail(recipientEmail));
            }
            default -> throw new IllegalStateException("Unsupported APP_EMAIL_MODE: " + mode);
        }
    }

    private void sendViaSmtp(String recipientEmail, String subject, String html) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            throw new IllegalStateException("SMTP mode configured but JavaMailSender bean is unavailable.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(appProperties.email().from(), appProperties.email().fromName());
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("OTP email dispatched via SMTP to {}", maskEmail(recipientEmail));
        } catch (MessagingException | java.io.UnsupportedEncodingException ex) {
            throw new IllegalStateException("Failed to dispatch OTP email via SMTP.", ex);
        }
    }

    private void sendViaResend(String recipientEmail, String subject, String html) {
        String apiKey = appProperties.email().resendApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Resend mode configured but RESEND_API_KEY is missing.");
        }
        String fromHeader = String.format("%s <%s>", appProperties.email().fromName(), appProperties.email().from());
        Map<String, Object> payload = Map.of(
                "from", fromHeader,
                "to", List.of(recipientEmail),
                "subject", subject,
                "html", html
        );
        restClient.post()
                .uri("https://api.resend.com/emails")
                .header("Authorization", "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
        log.info("OTP email dispatched via Resend to {}", maskEmail(recipientEmail));
    }

    private String maskEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 1) return "***";
        return email.charAt(0) + "***" + email.substring(at);
    }
}
