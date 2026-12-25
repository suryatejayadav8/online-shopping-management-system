package com.onlineshopping.repository;

import com.onlineshopping.entity.AccountStatus;
import com.onlineshopping.entity.Role;
import com.onlineshopping.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
    long countByRoleAndAccountStatus(Role role, AccountStatus status);
    List<User> findAllByOrderByCreatedAtDesc();
}
