package com.example.positivebackend.controller;

import com.example.positivebackend.dto.AuthRequest;
import com.example.positivebackend.dto.AuthResponse;
import com.example.positivebackend.dto.RegisterRequest;
import com.example.positivebackend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;

    // Endpoint do rejestracji użytkownika
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest request) {
        try {
            // Użycie serwisu do zarejestrowania użytkownika
            userService.registerUser(request);

            // Zwrócenie odpowiedzi z kodem 200
            return ResponseEntity.ok("Użytkownik został zarejestrowany");
        } catch (Exception e) {
            // Zwrócenie odpowiedzi z kodem 400
            return ResponseEntity.internalServerError().body("Wystąpił błąd podczas rejestracji użytkownika");
        }
    }

    // Endpoint do logowania użytkownika
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody AuthRequest request) {
        try {
            // przekazanie do serwisu
            AuthResponse response = userService.loginUser(request);
            return ResponseEntity.ok(response); // jeśli się udało
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Nieprawidłowe dane logowania");
        }
    }

}
