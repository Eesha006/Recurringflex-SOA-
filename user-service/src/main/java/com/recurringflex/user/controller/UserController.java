package com.recurringflex.user.controller;

import com.recurringflex.user.dto.*;
import com.recurringflex.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /** PUBLIC */
    @PostMapping("/register")
    public ResponseEntity<ApiMessage> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse created = userService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiMessage("User registered successfully", created));
    }

    /** PUBLIC — returns the JWT */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.login(request));
    }

    /** PROTECTED — list all users (passwords never exposed) */
    @GetMapping
    public ResponseEntity<java.util.List<UserResponse>> listUsers() {
        return ResponseEntity.ok(userService.getAll());
    }

    /** PROTECTED — requires Authorization: Bearer <token> */
    @GetMapping("/{id:\\d+}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getById(id));
    }

    /**
     * PROTECTED — internal helper used by SUBSCRIPTION-SERVICE if you want to
     * validate that a userId exists before activating a subscription.
     */
    @GetMapping("/{id:\\d+}/exists")
    public ResponseEntity<Map<String, Object>> exists(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("userId", id, "exists", userService.existsById(id)));
    }
}
