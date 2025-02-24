package com.example.positivebackend.controller;

import com.example.positivebackend.dto.AuthRequest;
import com.example.positivebackend.dto.AuthResponse;
import com.example.positivebackend.dto.RegisterRequest;
import com.example.positivebackend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;

    // Endpoint do rejestracji użytkownika
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest request) {
        try {
            // Użycie serwisu do zarejestrowania użytkownika
            userService.registerUser(request);

            // Zwrócenie odpowiedzi z kodem 200
            return ResponseEntity.ok("Użytkownik został zarejestrowany");
        } catch (IllegalArgumentException e) {
            // Zwrócenie odpowiedzi z kodem 400
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            // Zwrócenie odpowiedzi z kodem 500
            return ResponseEntity.internalServerError().body("Wystąpił błąd podczas rejestracji");
        }
    }

    // Endpoint do logowania użytkownika
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody AuthRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );

            AuthResponse response = userService.generateAuthResponse(request.getUsername());
            return ResponseEntity.ok(response);

        } catch (AuthenticationException e) {
            return ResponseEntity.badRequest().body("Nieprawidłowe dane logowania");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Nieprawidłowe dane logowania");
        }
    }

}
