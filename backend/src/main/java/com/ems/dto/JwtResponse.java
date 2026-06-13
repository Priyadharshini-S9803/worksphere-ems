package com.ems.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// This sends JWT token back to frontend after successful login
@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String name;
    private String email;
    private String role;
}