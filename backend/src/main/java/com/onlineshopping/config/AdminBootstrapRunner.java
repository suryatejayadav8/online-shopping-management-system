package com.onlineshopping.config;

import com.onlineshopping.entity.AccountStatus;
import com.onlineshopping.entity.Role;
import com.onlineshopping.entity.User;
import com.onlineshopping.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminBootstrapRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final AppProperties appProperties;

    public AdminBootstrapRunner(UserRepository userRepository, AppProperties appProperties) {
        this.userRepository = userRepository;
        this.appProperties = appProperties;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (appProperties.admin() == null || appProperties.admin().email() == null || appProperties.admin().email().isBlank()) {
            return;
        }
        String adminEmail = appProperties.admin().email().trim().toLowerCase();
        String adminName = appProperties.admin().fullName() != null && !appProperties.admin().fullName().isBlank()
                ? appProperties.admin().fullName().trim()
                : "Store Administrator";

        userRepository.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(
                existing -> {
                    if (existing.getRole() != Role.ADMIN) {
                        existing.setRole(Role.ADMIN);
                        existing.setEmailVerified(true);
                        existing.setAccountStatus(AccountStatus.ACTIVE);
                        userRepository.save(existing);
                        log.info("Promoted configured administrator account.");
                    }
                },
                () -> {
                    User admin = new User();
                    admin.setEmail(adminEmail);
                    admin.setFullName(adminName);
                    admin.setRole(Role.ADMIN);
                    admin.setEmailVerified(true);
                    admin.setAccountStatus(AccountStatus.ACTIVE);
                    userRepository.save(admin);
                    log.info("Bootstrapped initial administrator account.");
                }
        );
    }
}
