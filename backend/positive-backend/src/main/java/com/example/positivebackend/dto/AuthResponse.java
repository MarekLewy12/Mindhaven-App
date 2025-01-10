package com.example.positivebackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String Token;  // Token, który zostanie zwrócony użytkownikowi
    private String username;  // Nazwa użytkownika
}
