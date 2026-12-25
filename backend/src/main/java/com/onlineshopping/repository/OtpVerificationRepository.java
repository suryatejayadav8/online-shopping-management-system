package com.onlineshopping.repository;

import com.onlineshopping.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByEmailIgnoreCaseOrderByCreatedAtDesc(String email);

    Optional<OtpVerification> findTopByEmailIgnoreCaseAndUsedFalseOrderByCreatedAtDesc(String email);

    long countByEmailIgnoreCaseAndCreatedAtAfter(String email, Instant since);

    long countByRequestIpAndCreatedAtAfter(String requestIp, Instant since);

    @Modifying
    @Query("UPDATE OtpVerification o SET o.used = true WHERE LOWER(o.email) = LOWER(:email) AND o.used = false")
    int invalidateActiveOtpsForEmail(@Param("email") String email);
}
