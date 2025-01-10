package com.example.positivebackend.service;

import com.example.positivebackend.model.User;
import com.example.positivebackend.repository.UserRepository;
import com.example.positivebackend.dto.RegisterRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Metoda do rejestracji użytkownika
    public void registerUser(RegisterRequest request) {
        // Sprawdzenie czy użytkownik o podanej nazwie użytkownika już istnieje
        if (userRepository.findByUsername(request.getUsername()) != null) {
            throw new IllegalArgumentException("Użytkownik o podanej nazwie już istnieje");
        }

        // Sprawdzenie czy użytkownik o podanym adresie email już istnieje
        if (userRepository.findByEmail(request.getEmail()) != null) {
            throw new IllegalArgumentException("Użytkownik o podanym adresie email już istnieje");
        }

        // Utworzenie nowego użytkownika
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        // Zahashowanie hasła
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Zapisanie użytkownika w bazie danych
        userRepository.save(user);
    }

    // Metoda do pobierania użytkownika po nazwie użytkownika
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }
}
