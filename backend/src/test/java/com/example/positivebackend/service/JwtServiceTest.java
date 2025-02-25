package com.example.positivebackend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class JwtServiceTest {

    @InjectMocks
    private JwtService jwtService;

    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        // Inicjalizacja JwtService z wartościami testowymi

        // klucz
        ReflectionTestUtils.setField(jwtService, "secretKey", "YmFkY29tcGxldGVqYXZhYzJzZWRpdmVyeWZyZmVzdmVyYWNhZG91ZXI=");
        
        // czas ważności tokenu
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 3600000L);

        // użytkownik
        userDetails = User.withUsername("testuser")
                .password("password")
                .authorities(Collections.emptyList())
                .build();
    }

    @Test
    void shouldGenerateTokenWithCorrectUsername() {
        // given
        String token = jwtService.generateToken(userDetails);

        // when
        assertNotNull(token);

        // then
        assertEquals("testuser", jwtService.extractUsername(token));
    }

    @Test
    void shouldValidateTokenForCorrectUser() {
        // given
        String token = jwtService.generateToken(userDetails);

        // then
        assertTrue(jwtService.isTokenValid(token, userDetails));
    }
}
