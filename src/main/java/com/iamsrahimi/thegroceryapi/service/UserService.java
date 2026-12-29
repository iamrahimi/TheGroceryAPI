package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.User;
import com.iamsrahimi.thegroceryapi.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Service;


import java.util.List;

@Service
public class UserService
{
    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder)
    {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAll()
    {
        return userRepository.findAll();
    }

    public User getUserById(int userId)
    {
        return userRepository.findById(userId).orElse(null);
    }

    public User getByUserName(String username)
    {
        return userRepository.findByUsername(username);
    }

    public int getIdByUsername(String username)
    {
        User user = userRepository.findByUsername(username);
        return user != null ? user.getId() : -1;
    }

    public boolean exists(String username)
    {
        return userRepository.existsByUsername(username);
    }

    // IMPROVEMENT: Enforce at least eight characters and the BCrypt 72-byte limit.
    private void validateNewPassword(String password) {
        if (password == null || password.isBlank()
                || password.codePointCount(0, password.length()) < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Use at least 8 characters and at most 72 UTF-8 bytes.");
        }
    }

    // NEW FEATURE: Verify the current password and hash the replacement before saving.
    @Transactional
    public void changePassword(int userId, String current, String replacement) {
        validateNewPassword(replacement);
        if (current == null || current.isEmpty() || current.getBytes(StandardCharsets.UTF_8).length > 72
                || replacement.equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid password change");
        }
        User user = userRepository.findUserById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!passwordEncoder.matches(current, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Incorrect current password");
        }
        user.setPassword(passwordEncoder.encode(replacement));
        userRepository.saveAndFlush(user);
    }

    // SECURITY: Validate and hash new account passwords before persistence.
    public User create(User user)
    {
        validateNewPassword(user.getPassword());
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }
}
