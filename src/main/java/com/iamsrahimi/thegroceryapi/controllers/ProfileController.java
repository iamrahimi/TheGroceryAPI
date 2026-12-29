package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Profile;
import com.iamsrahimi.thegroceryapi.service.ProfileService;
import com.iamsrahimi.thegroceryapi.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/profile")
@PreAuthorize("isAuthenticated()")
@CrossOrigin
public class ProfileController {
    private final ProfileService service;
    private final UserService users;

    public ProfileController(ProfileService service, UserService users) {
        this.service = service;
        this.users = users;
    }

    private int userId(Principal principal) {
        return users.getByUserName(principal.getName()).getId();
    }

    public record PasswordChange(String currentPassword, String newPassword) {
        @Override public String toString() { return "PasswordChange[redacted]"; }
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(Principal principal, @RequestBody PasswordChange request) {
        users.changePassword(userId(principal), request.currentPassword(), request.newPassword());
    }

    @GetMapping
    public Profile getProfile(Principal principal) {
        return service.getByUserId(userId(principal));
    }

    @PutMapping
    public Profile update(Principal principal, @RequestBody Profile profile) {
        return service.update(userId(principal), profile);
    }
}
