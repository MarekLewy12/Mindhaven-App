package com.example.positivebackend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.Date;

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
    @DisplayName("Should generate token with correct username")
    void shouldGenerateTokenWithCorrectUsername() {
        // given
        String token = jwtService.generateToken(userDetails);

        // when
        assertNotNull(token);

        // then
        assertEquals("testuser", jwtService.extractUsername(token));
    }

    @Test
    @DisplayName("Should extract username from token correctly")
    void shouldValidateTokenForCorrectUser() {
        // given
        String token = jwtService.generateToken(userDetails);

        // then
        assertTrue(jwtService.isTokenValid(token, userDetails));
    }

    @Test
    @DisplayName("Should not validate token for incorrect user")
    void shouldNotValidateTokenForIncorrectUser() {
        // given
        String token = jwtService.generateToken(userDetails);

        // when
        UserDetails otherUser = User.withUsername("otheruser")
                .password("password")
                .authorities(Collections.emptyList())
                .build();

        // then
        assertFalse(jwtService.isTokenValid(token, otherUser));
    }

    @Test
    @DisplayName("Should create token with correct structure")
    void shouldCreateTokenWithCorrectStructure() {
        // given
        String token = jwtService.generateToken(userDetails);

        // when
        String[] split = token.split("\\.");

        // then
        assertEquals(3, split.length, "Token should have 3 parts");
    }

    @Test
    @DisplayName("Should reject token that has expired")
    void shouldRejectExpiredToken() {
        // given
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", -100000);
        String token = jwtService.generateToken(userDetails);

        // then
        assertFalse(jwtService.isTokenValid(token, userDetails));
    }

    @Test
    @DisplayName("Should extract expiration date from token correctly")
    void shouldExtractExpirationDateFromToken() {
        // given
        String token = jwtService.generateToken(userDetails);

        // when
        Date expirationDate = jwtService.extractExpiration(token);
        Date now = new Date();
        assertTrue(expirationDate.after(now)); // expiration date should be in the future

        long expectedDate = now.getTime() + 3600000L;
        long actualDate = expirationDate.getTime();

        // then
        assertTrue(Math.abs(expectedDate - actualDate) < 10000); // expiration date should be within 10 seconds of expected date


    }
}
