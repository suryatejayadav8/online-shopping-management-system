package com.onlineshopping.service;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LocalEmailOutbox {

    public record SentOtpEmail(String recipient, String subject, String htmlBody, String otp, Instant sentAt) {}

    private final Map<String, SentOtpEmail> latestByRecipient = new ConcurrentHashMap<>();

    public void record(SentOtpEmail email) {
        latestByRecipient.put(email.recipient().toLowerCase(), email);
    }

    public Optional<SentOtpEmail> getLatestFor(String recipient) {
        return Optional.ofNullable(latestByRecipient.get(recipient.toLowerCase()));
    }

    public void clear() {
        latestByRecipient.clear();
    }
}
