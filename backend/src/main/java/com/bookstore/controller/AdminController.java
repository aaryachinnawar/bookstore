package com.bookstore.controller;

import com.bookstore.dto.request.UserStatusRequest;
import com.bookstore.dto.response.UserResponse;
import com.bookstore.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin-only operations for user and platform management")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    @Operation(summary = "Get all users on the platform. ADMIN only.")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/users/{id}/status")
    @Operation(summary = "Activate or deactivate a user account. ADMIN only.")
    public ResponseEntity<UserResponse> setUserStatus(
            @PathVariable("id") Long id,
            @Valid @RequestBody UserStatusRequest request) {
        return ResponseEntity.ok(userService.setUserStatus(id, request.getIsActive()));
    }
}
