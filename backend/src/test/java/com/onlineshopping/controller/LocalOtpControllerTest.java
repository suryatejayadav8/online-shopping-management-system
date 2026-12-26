package com.onlineshopping.controller;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.repository.UserRepository;
import com.onlineshopping.security.JwtAuthenticationFilter;
import com.onlineshopping.security.JwtService;
import com.onlineshopping.security.RestAccessDeniedHandler;
import com.onlineshopping.security.RestAuthenticationEntryPoint;
import com.onlineshopping.service.LocalEmailOutbox;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class LocalOtpControllerTest {

    @Nested
    @WebMvcTest(LocalOtpController.class)
    @Import({
            com.onlineshopping.config.SecurityConfig.class,
            JwtAuthenticationFilter.class,
            JwtService.class,
            RestAuthenticationEntryPoint.class,
            RestAccessDeniedHandler.class
    })
    @EnableConfigurationProperties(AppProperties.class)
    @ActiveProfiles("dev")
    @TestPropertySource(properties = {
            "app.email.mode=local",
            "app.jwt.secret=test_only_jwt_secret_minimum_64_characters_long_for_hs256_signing_key",
            "app.jwt.expiration-ms=86400000",
            "app.jwt.cookie-name=novamart_auth"
    })
    class DevLocalModeTests {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private LocalEmailOutbox localEmailOutbox;

        @MockitoBean
        private UserRepository userRepository;

        @Test
        void getOtp_returnsOnlyOtpAndSentAt_whenExists() throws Exception {
            Instant sentAt = Instant.parse("2026-12-26T08:00:00Z");
            when(localEmailOutbox.getLatestFor("dev@example.com"))
                    .thenReturn(Optional.of(new LocalEmailOutbox.SentOtpEmail(
                            "dev@example.com", "Subject", "<html>secret-body</html>", "654321", sentAt
                    )));

            mockMvc.perform(get("/api/dev/otp").param("email", "Dev@Example.com"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.otp").value("654321"))
                    .andExpect(jsonPath("$.sentAt").value("2026-12-26T08:00:00Z"))
                    .andExpect(jsonPath("$.htmlBody").doesNotExist())
                    .andExpect(jsonPath("$.subject").doesNotExist())
                    .andExpect(jsonPath("$.recipient").doesNotExist());
        }

        @Test
        void getOtp_returns404_whenNotFound() throws Exception {
            when(localEmailOutbox.getLatestFor("missing@example.com"))
                    .thenReturn(Optional.empty());

            mockMvc.perform(get("/api/dev/otp").param("email", "missing@example.com"))
                    .andExpect(status().isNotFound());
        }
    }

    @Nested
    @WebMvcTest(LocalOtpController.class)
    @Import({
            com.onlineshopping.config.SecurityConfig.class,
            JwtAuthenticationFilter.class,
            JwtService.class,
            RestAuthenticationEntryPoint.class,
            RestAccessDeniedHandler.class
    })
    @EnableConfigurationProperties(AppProperties.class)
    @ActiveProfiles("prod")
    @TestPropertySource(properties = {
            "app.email.mode=local",
            "app.jwt.secret=test_only_jwt_secret_minimum_64_characters_long_for_hs256_signing_key",
            "app.jwt.expiration-ms=86400000",
            "app.jwt.cookie-name=novamart_auth"
    })
    class ProdProfileDisabledTests {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private LocalEmailOutbox localEmailOutbox;

        @MockitoBean
        private UserRepository userRepository;

        @Test
        void getOtp_isUnavailableInProdProfile() throws Exception {
            mockMvc.perform(get("/api/dev/otp").param("email", "dev@example.com"))
                    .andExpect(status().isUnauthorized());
        }
    }
}
