package com.ems.repository;

import com.ems.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

// JpaRepository gives us free CRUD methods like save(), findAll(), deleteById()
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Custom method to find user by email (used during login)
    Optional<User> findByEmail(String email);

    // Check if email already exists (used during register)
    boolean existsByEmail(String email);
}