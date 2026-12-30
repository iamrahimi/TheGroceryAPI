package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.User;
import com.iamsrahimi.thegroceryapi.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;
    @InjectMocks UserService service;

    @Test
    void eightCharacterPasswordIsEncodedBeforeSave() {
        User user = new User(0, "shopper", "abc12345", "ROLE_USER");
        when(encoder.encode("abc12345")).thenReturn("encoded-value");
        service.create(user);
        verify(users).save(argThat(saved -> "encoded-value".equals(saved.getPassword())));
    }

    @Test
    void sevenCharacterPasswordIsRejected() {
        User user = new User(0, "shopper", "abc1234", "ROLE_USER");
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.create(user));
        assertEquals(400, ex.getStatusCode().value());
        verifyNoInteractions(encoder, users);
    }

    @Test
    void wrongCurrentPasswordLeavesStoredPasswordUnchanged() {
        User user = new User(7, "shopper", "old-hash", "ROLE_USER");
        when(users.findUserById(7)).thenReturn(Optional.of(user));
        when(encoder.matches("wrong", "old-hash")).thenReturn(false);
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changePassword(7, "wrong", "newPass123"));
        assertEquals(422, ex.getStatusCode().value());
        assertEquals("old-hash", user.getPassword());
        verify(users, never()).saveAndFlush(any(User.class));
    }

    @Test
    void correctPasswordAllowsChange() {
        User user = new User(7, "shopper", "old-hash", "ROLE_USER");
        when(users.findUserById(7)).thenReturn(Optional.of(user));
        when(encoder.matches("oldPass123", "old-hash")).thenReturn(true);
        when(encoder.encode("newPass123")).thenReturn("new-hash");
        service.changePassword(7, "oldPass123", "newPass123");
        assertEquals("new-hash", user.getPassword());
        verify(users).saveAndFlush(user);
    }
}
