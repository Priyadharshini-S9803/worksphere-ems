package com.ems.dto;

import lombok.Data;

// This carries login data from frontend to backend
@Data
public class LoginRequest {
    private String email;
    private String password;
}