package com.ems.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// @Entity tells Spring this class maps to a database table
@Entity
@Table(name = "users")
@Data                  // Lombok: auto generates getters, setters, toString
@NoArgsConstructor     // Lombok: auto generates empty constructor
@AllArgsConstructor    // Lombok: auto generates constructor with all fields
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;  // will be BCrypt hashed

    @Column(nullable = false)
    private String role;      // "USER" or "ADMIN"
}
