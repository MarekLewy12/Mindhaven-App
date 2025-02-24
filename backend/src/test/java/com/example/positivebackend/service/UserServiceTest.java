package com.example.positivebackend.service;

import org.junit.jupiter.api.Test;
import com.example.positivebackend.dto.AuthResponse;
import com.example.positivebackend.dto.RegisterRequest;
import com.example.positivebackend.model.User;
import com.example.positivebackend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserService userService;

    private RegisterRequest validRequest;
    private User existingUser;

    @BeforeEach
    void setUp() {
        validRequest = new RegisterRequest();
        validRequest.setUsername("testUser");
        validRequest.setEmail("test@example.com");
        validRequest.setPassword("password123");

        existingUser = new User();
        existingUser.setId(1L);
        existingUser.setUsername("existingUser");
        existingUser.setEmail("existing@example.com");
        existingUser.setPassword("encodedPassword");
    }

    @Test
    void registerUser_WithValidData_ShouldRegisterSuccessfully() {
        // given
        when(userRepository.findByUsername(validRequest.getUsername())).thenReturn(null);
        when(userRepository.findByEmail(validRequest.getEmail())).thenReturn(null);
        when(passwordEncoder.encode(validRequest.getPassword())).thenReturn("encodedPassword");

        // when
        userService.registerUser(validRequest);

        // then
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void registerUser_WithExistingUsername_ShouldThrowException() {
        // given
        when(userRepository.findByUsername(validRequest.getUsername())).thenReturn(existingUser);

        // when & then
        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            userService.registerUser(validRequest);
        });

        // then
        assertEquals("Użytkownik o podanej nazwie już istnieje", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerUser_WithExistingEmail_ShouldThrowException() {
        // given
        when(userRepository.findByUsername(validRequest.getUsername())).thenReturn(null);
        when(userRepository.findByEmail(validRequest.getEmail())).thenReturn(existingUser);

        // when & then
        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            userService.registerUser(validRequest);
        });

        // then
        assertEquals("Użytkownik o podanym adresie email już istnieje", exception.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void generateAuthResponse_ShouldReturnTokenAndUsername() {
        // given
        String username = "testUser";
        String token = "testToken";

        User user = new User();
        user.setUsername(username);
        user.setPassword("encodedPassword");

        when(userRepository.findByUsername(username)).thenReturn(user);
        when(jwtService.generateToken(any(UserDetails.class))).thenReturn(token);

        // when
        AuthResponse response = userService.generateAuthResponse(username);

        // then
        assertNotNull(response);
        assertEquals(token, response.getToken());
        assertEquals(username, response.getUsername());
    }

}
