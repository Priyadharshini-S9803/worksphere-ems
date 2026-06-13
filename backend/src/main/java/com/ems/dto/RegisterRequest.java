package com.ems.dto;

import lombok.Data;

// DTO = Data Transfer Object
// This carries registration data from frontend to backend
@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
}