package com.lms.service;

import com.lms.dto.LoginRequest;
import com.lms.dto.LoginResponse;
import com.lms.dto.RegisterRequest;
import com.lms.model.User;
import com.lms.repository.UserRepository;
import com.lms.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService Unit Tests")
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;
    private LoginRequest loginRequest;
    private User mockUser;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setUsername("testuser");
        registerRequest.setEmail("test@gmail.com");
        registerRequest.setPassword("password123");

        loginRequest = new LoginRequest();
        loginRequest.setEmail("test@gmail.com");
        loginRequest.setPassword("password123");

        mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("testuser");
        mockUser.setEmail("test@gmail.com");
        mockUser.setPassword("$2a$10$hashedPassword");
        mockUser.setRole(User.Role.ROLE_USER);
    }

    @Test
    @DisplayName("Register - Success with ROLE_USER by default")
    void testRegister_Success_DefaultUserRole() {
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(userRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("$2a$10$hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        User result = authService.register(registerRequest);

        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
        assertEquals("test@gmail.com", result.getEmail());
        assertEquals(User.Role.ROLE_USER, result.getRole());
        verify(userRepository, times(1)).save(any(User.class));
        verify(passwordEncoder, times(1)).encode("password123");
    }

    @Test
    @DisplayName("Register - Duplicate email throws RuntimeException")
    void testRegister_DuplicateEmail_ThrowsException() {
        when(userRepository.existsByEmail("test@gmail.com")).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> authService.register(registerRequest));

        assertTrue(exception.getMessage().contains("already registered"));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Register - Duplicate username throws RuntimeException")
    void testRegister_DuplicateUsername_ThrowsException() {
        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> authService.register(registerRequest));

        assertTrue(exception.getMessage().contains("already taken"));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Register - Admin role assigned when role=ADMIN")
    void testRegister_AdminRole_WhenRoleSetToAdmin() {
        registerRequest.setRole("ADMIN");

        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(userRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("$2a$10$hashedPassword");

        User adminUser = new User();
        adminUser.setRole(User.Role.ROLE_ADMIN);
        when(userRepository.save(any(User.class))).thenReturn(adminUser);

        User result = authService.register(registerRequest);

        assertEquals(User.Role.ROLE_ADMIN, result.getRole());
    }

    @Test
    @DisplayName("Login - Success returns token and user info")
    void testLogin_Success_ReturnsTokenAndUserInfo() {
        org.springframework.security.core.userdetails.User springUser =
                new org.springframework.security.core.userdetails.User(
                        "test@gmail.com", "$2a$10$hashedPassword",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER")));

        Authentication mockAuth = mock(Authentication.class);
        when(mockAuth.getPrincipal()).thenReturn(springUser);
        when(authenticationManager.authenticate(any())).thenReturn(mockAuth);
        when(jwtUtil.generateToken(any())).thenReturn("mockJwtToken123");
        when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(mockUser));

        LoginResponse response = authService.login(loginRequest);

        assertNotNull(response);
        assertEquals("mockJwtToken123", response.getToken());
        assertEquals("test@gmail.com", response.getEmail());
        assertEquals("testuser", response.getUsername());
        assertEquals("ROLE_USER", response.getRole());
        verify(jwtUtil, times(1)).generateToken(any());
    }

    @Test
    @DisplayName("Login - Invalid credentials throws BadCredentialsException")
    void testLogin_InvalidCredentials_ThrowsException() {
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        assertThrows(BadCredentialsException.class,
                () -> authService.login(loginRequest));

        verify(jwtUtil, never()).generateToken(any());
    }
}