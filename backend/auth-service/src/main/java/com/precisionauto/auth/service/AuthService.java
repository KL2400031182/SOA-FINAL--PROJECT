package com.precisionauto.auth.service;

import com.precisionauto.auth.dto.AuthResponse;
import com.precisionauto.auth.dto.LoginRequest;
import com.precisionauto.auth.dto.RegisterRequest;
import com.precisionauto.auth.dto.UserDto;
import com.precisionauto.auth.entity.Role;

import java.util.List;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(String oldToken);
    void logout(String token);
    UserDto getCurrentUser(String email);
    UserDto getUserById(Long id);
    List<UserDto> getAllUsers();
    List<UserDto> getUsersByRole(Role role);
    UserDto updateUser(Long id, UserDto request);
    void deleteUser(Long id);
}
