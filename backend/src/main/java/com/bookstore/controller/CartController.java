package com.bookstore.controller;

import com.bookstore.dto.request.CartItemRequest;
import com.bookstore.dto.response.CartResponse;
import com.bookstore.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Cart", description = "Shopping cart management for CUSTOMER role")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get the current customer's cart.")
    public ResponseEntity<CartResponse> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a book to cart.")
    public ResponseEntity<CartResponse> addItem(
            @Valid @RequestBody CartItemRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(cartService.addItem(request, authentication.getName()));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update cart item quantity.")
    public ResponseEntity<CartResponse> updateItem(
            @PathVariable("itemId") Long itemId,
            @Valid @RequestBody CartItemRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(cartService.updateItem(itemId, request, authentication.getName()));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove item from cart.")
    public ResponseEntity<CartResponse> removeItem(
            @PathVariable("itemId") Long itemId,
            Authentication authentication) {
        return ResponseEntity.ok(cartService.removeItem(itemId, authentication.getName()));
    }

    @DeleteMapping
    @Operation(summary = "Clear entire cart.")
    public ResponseEntity<Map<String, String>> clearCart(Authentication authentication) {
        cartService.clearCart(authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Cart cleared"));
    }
}
