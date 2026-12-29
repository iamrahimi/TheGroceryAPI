package com.iamsrahimi.thegroceryapi.controllers;

import com.iamsrahimi.thegroceryapi.models.Profile;
import com.iamsrahimi.thegroceryapi.models.User;
import com.iamsrahimi.thegroceryapi.models.authentication.LoginDto;
import com.iamsrahimi.thegroceryapi.models.authentication.LoginResponseDto;
import com.iamsrahimi.thegroceryapi.models.authentication.RegisterUserDto;
import com.iamsrahimi.thegroceryapi.security.jwt.JWTFilter;
import com.iamsrahimi.thegroceryapi.security.jwt.TokenProvider;
import com.iamsrahimi.thegroceryapi.service.ProfileService;
import com.iamsrahimi.thegroceryapi.service.UserService;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;



@RestController
@CrossOrigin
@PreAuthorize("permitAll()")
public class AuthenticationController {

    private final TokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;
    private UserService userService;
    private ProfileService profileService;

    public AuthenticationController(TokenProvider tokenProvider, AuthenticationManager authenticationManager, UserService userService, ProfileService profileService) {
        this.tokenProvider = tokenProvider;
        this.authenticationManager = authenticationManager;
        this.userService = userService;
        this.profileService = profileService;
    }

    // NEW FEATURE: Authentication API alias keeps the original login route working.
    @PostMapping({"/login", "/api/auth/login"})
    public ResponseEntity<LoginResponseDto> login(@Valid @RequestBody LoginDto loginDto) {
        try
        {
            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(loginDto.getUsername(), loginDto.getPassword());

            Authentication authentication = authenticationManager.authenticate(authenticationToken);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = tokenProvider.createToken(authentication, false);

            User user = userService.getByUserName(loginDto.getUsername());

            HttpHeaders httpHeaders = new HttpHeaders();
            httpHeaders.add(JWTFilter.AUTHORIZATION_HEADER, "Bearer " + jwt);
            return new ResponseEntity<>(new LoginResponseDto(jwt, user), httpHeaders, HttpStatus.OK);
        }
        catch (AuthenticationException e)
        {
            // bad username/password -> 401 (not a 500)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        }
    }

    // NEW FEATURE: Register a customer and create their profile in one transaction.
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping({"/register", "/api/auth/register"})
    public ResponseEntity<User> register(@Valid @RequestBody RegisterUserDto newUser) {

        // IMPROVEMENT: Validate username and matching passwords before saving.
        if (newUser.getUsername() == null || newUser.getUsername().trim().isEmpty() || newUser.getUsername().trim().length() > 50)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid username");
        newUser.setUsername(newUser.getUsername().trim());
        if (newUser.getPassword() == null || !newUser.getPassword().equals(newUser.getConfirmPassword()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords must match");
        boolean exists = userService.exists(newUser.getUsername());
        if (exists)
        {
            // BUG FIX: Return HTTP 409 for an existing username instead of an internal server error.
            // duplicate username -> 400 (not a 500)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User Already Exists.");
        }

        // SECURITY: Assign ROLE_USER on the server; never trust a requested admin role.
        // create user
        User user = userService.create(new User(0, newUser.getUsername(), newUser.getPassword(), "ROLE_USER"));

        // create profile
        Profile profile = new Profile();
        profile.setUserId(user.getId());
        profileService.create(profile);

        return new ResponseEntity<>(user, HttpStatus.CREATED);
    }

    // NEW FEATURE: Return the signed-in user as JSON without exposing the password.
    @GetMapping("/api/auth/me")
    @PreAuthorize("isAuthenticated()")
    public User currentUser(java.security.Principal principal) {
        return userService.getByUserName(principal.getName());
    }

}
