package com.precisionauto.auth.service;

import com.precisionauto.auth.dto.AuthResponse;
import com.precisionauto.auth.dto.LoginRequest;
import com.precisionauto.auth.dto.RegisterRequest;
import com.precisionauto.auth.entity.Role;
import com.precisionauto.auth.entity.User;
import com.precisionauto.auth.exception.InvalidCredentialsException;
import com.precisionauto.auth.exception.UserAlreadyExistsException;
import com.precisionauto.auth.repository.UserRepository;
import com.precisionauto.auth.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthServiceImpl authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User(1L, "John Doe", "john@example.com", "encodedPassword", "1234567890", Role.CUSTOMER);
    }

    @Test
    void testRegisterSuccess() {
        RegisterRequest request = new RegisterRequest("John Doe", "john@example.com", "password123", "1234567890", Role.CUSTOMER);
        when(userRepository.existsByEmail(request.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(request.getPassword())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtUtil.generateToken(any(User.class))).thenReturn("dummyJwtToken");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("dummyJwtToken", response.getToken());
        assertEquals("john@example.com", response.getEmail());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void testRegisterDuplicateEmailThrowsException() {
        RegisterRequest request = new RegisterRequest("John Doe", "john@example.com", "password123", "1234567890", Role.CUSTOMER);
        when(userRepository.existsByEmail(request.getEmail())).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testLoginSuccess() {
        LoginRequest request = new LoginRequest("john@example.com", "password123");
        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches(request.getPassword(), sampleUser.getPassword())).thenReturn(true);
        when(jwtUtil.generateToken(sampleUser)).thenReturn("dummyJwtToken");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("dummyJwtToken", response.getToken());
    }

    @Test
    void testLoginInvalidCredentialsThrowsException() {
        LoginRequest request = new LoginRequest("john@example.com", "wrongPassword");
        when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches(request.getPassword(), sampleUser.getPassword())).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> authService.login(request));
    }
}
