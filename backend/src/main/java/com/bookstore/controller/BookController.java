package com.bookstore.controller;

import com.bookstore.dto.request.BookRequest;
import com.bookstore.dto.response.BookResponse;
import com.bookstore.service.BookService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Tag(name = "Books", description = "Browse, search, and manage books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping("/books")
    @Operation(summary = "Get all active books. Supports search and filter. Public endpoint.")
    public ResponseEntity<List<BookResponse>> getBooks(
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice) {

        if (q != null || category != null || minPrice != null || maxPrice != null) {
            return ResponseEntity.ok(bookService.searchBooks(q, category, minPrice, maxPrice));
        }
        return ResponseEntity.ok(bookService.getAllActiveBooks());
    }

    @GetMapping("/books/{id}")
    @Operation(summary = "Get book detail by ID. Public endpoint.")
    public ResponseEntity<BookResponse> getBookById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(bookService.getBookById(id));
    }

    // ── Seller endpoints ──────────────────────────────────

    @GetMapping("/seller/books")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Get all books belonging to the authenticated seller.")
    public ResponseEntity<List<BookResponse>> getMyBooks(Authentication authentication) {
        return ResponseEntity.ok(bookService.getBooksBySeller(authentication.getName()));
    }

    @PostMapping("/books")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Create a new book listing. SELLER only.")
    public ResponseEntity<BookResponse> createBook(
            @Valid @RequestBody BookRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookService.createBook(request, authentication.getName()));
    }

    @PutMapping("/books/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    @Operation(summary = "Update a book. Sellers can only update their own books.")
    public ResponseEntity<BookResponse> updateBook(
            @PathVariable("id") Long id,
            @Valid @RequestBody BookRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(bookService.updateBook(id, request, authentication.getName()));
    }

    @DeleteMapping("/books/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    @Operation(summary = "Soft delete (deactivate) a book.")
    public ResponseEntity<Map<String, String>> deactivateBook(
            @PathVariable("id") Long id,
            Authentication authentication) {
        bookService.deactivateBook(id, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Book deactivated successfully"));
    }

    // ── Admin endpoints ───────────────────────────────────

    @GetMapping("/admin/books")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get ALL books including inactive. ADMIN only.")
    public ResponseEntity<List<BookResponse>> getAllBooksAdmin() {
        return ResponseEntity.ok(bookService.getAllBooksAdmin());
    }
}
