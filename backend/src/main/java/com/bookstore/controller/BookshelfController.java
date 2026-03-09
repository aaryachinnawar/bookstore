package com.bookstore.controller;

import com.bookstore.dto.request.BookshelfItemRequest;
import com.bookstore.dto.response.BookshelfItemResponse;
import com.bookstore.dto.response.BookshelfResponse;
import com.bookstore.service.BookshelfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bookshelf")
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Virtual Bookshelf", description = "⭐ Personalized reading library — Currently Reading, Completed, Wishlist")
public class BookshelfController {

    private final BookshelfService bookshelfService;

    public BookshelfController(BookshelfService bookshelfService) {
        this.bookshelfService = bookshelfService;
    }

    @GetMapping
    @Operation(summary = "Get the current customer's bookshelf with all items.")
    public ResponseEntity<BookshelfResponse> getMyBookshelf(Authentication authentication) {
        return ResponseEntity.ok(bookshelfService.getMyBookshelf(authentication.getName()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a book to the bookshelf with a reading status.")
    public ResponseEntity<BookshelfItemResponse> addToBookshelf(
            @Valid @RequestBody BookshelfItemRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookshelfService.addToBookshelf(request, authentication.getName()));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update reading status or progress percentage for a bookshelf item.")
    public ResponseEntity<BookshelfItemResponse> updateItem(
            @PathVariable("itemId") Long itemId,
            @Valid @RequestBody BookshelfItemRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(bookshelfService.updateItem(itemId, request, authentication.getName()));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove a book from the bookshelf.")
    public ResponseEntity<Map<String, String>> removeFromBookshelf(
            @PathVariable("itemId") Long itemId,
            Authentication authentication) {
        bookshelfService.removeFromBookshelf(itemId, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Book removed from bookshelf"));
    }
}
