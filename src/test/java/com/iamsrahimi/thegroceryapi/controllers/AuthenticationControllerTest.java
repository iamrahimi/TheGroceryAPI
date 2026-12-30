package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Profile;
import com.iamsrahimi.thegroceryapi.models.User;
import com.iamsrahimi.thegroceryapi.models.authentication.RegisterUserDto;
import com.iamsrahimi.thegroceryapi.security.jwt.TokenProvider;
import com.iamsrahimi.thegroceryapi.service.ProfileService;
import com.iamsrahimi.thegroceryapi.service.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticationControllerTest {
    @Mock UserService users;
    @Mock ProfileService profiles;
    @Mock TokenProvider tokens;
    @Mock AuthenticationManager authentication;
    @InjectMocks AuthenticationController controller;

    private RegisterUserDto registration() {
        RegisterUserDto request = new RegisterUserDto();
        request.setUsername("shopper");
        request.setPassword("example123");
        request.setConfirmPassword("example123");
        return request;
    }

    @Test
    void registrationCreatesCustomerAndMatchingProfile() {
        RegisterUserDto request = registration();
        request.setRole("ROLE_ADMIN");
        when(users.create(any(User.class))).thenAnswer(call -> {
            User user = call.getArgument(0);
            user.setId(7);
            return user;
        });
        var response = controller.register(request);
        assertEquals(201, response.getStatusCode().value());
        User created = response.getBody();
        assertNotNull(created);
        assertEquals("ROLE_USER", created.getRole());
        assertEquals("shopper", created.getUsername());
        verify(profiles).create(argThat((Profile profile) -> profile.getUserId() == 7));
    }

    @Test
    void duplicateUsernameReturns409WithoutCreatingProfile() {
        when(users.exists("shopper")).thenReturn(true);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> controller.register(registration()));
        assertEquals(409, ex.getStatusCode().value());
        verify(users, never()).create(any(User.class));
        verifyNoInteractions(profiles);
    }

    @Test
    void mismatchedPasswordsReturn400() {
        RegisterUserDto request = registration();
        request.setConfirmPassword("different");
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> controller.register(request));
        assertEquals(400, ex.getStatusCode().value());
        verifyNoInteractions(users, profiles);
    }
}
