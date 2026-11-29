package com.cubetech.events.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import com.cubetech.events.common.ApiException;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final StaffUserRepository staffUsers;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(StaffUserRepository staffUsers, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.staffUsers = staffUsers;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record LoginRequest(
            @NotBlank(message = "Username is required.") String username,
            @NotBlank(message = "Password is required.") String password) {
    }

    public record StaffProfile(Long id, String username, String name, String role) {
    }

    public record LoginResponse(String token, StaffProfile user) {
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        StaffUser user = staffUsers.findByUsernameIgnoreCase(req.username().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_LOGIN",
                        "Incorrect username or password."));
        return new LoginResponse(jwtService.issue(user),
                new StaffProfile(user.getId(), user.getUsername(), user.getName(), user.getRole().name()));
    }

    @GetMapping("/me")
    public StaffProfile me(@AuthenticationPrincipal Jwt jwt) {
        return new StaffProfile(JwtService.staffId(jwt), jwt.getSubject(), jwt.getClaimAsString("name"),
                jwt.getClaimAsString("role"));
    }
}
