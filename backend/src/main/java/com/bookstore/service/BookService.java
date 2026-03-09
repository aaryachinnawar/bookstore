package com.bookstore.service;

import com.bookstore.dto.request.BookRequest;
import com.bookstore.dto.response.BookResponse;
import com.bookstore.entity.Book;
import com.bookstore.entity.User;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BookService(BookRepository bookRepository, UserRepository userRepository) {
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    public List<BookResponse> getAllActiveBooks() {
        return bookRepository.findByIsActiveTrue()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<BookResponse> searchBooks(String query, String category, BigDecimal minPrice, BigDecimal maxPrice) {
        return bookRepository.searchBooks(query, category, minPrice, maxPrice)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findByIdAndIsActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        return toResponse(book);
    }

    public List<BookResponse> getBooksBySeller(String sellerEmail) {
        User seller = getUserByEmail(sellerEmail);
        return bookRepository.findBySellerAndIsActiveTrue(seller)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public BookResponse createBook(BookRequest request, String sellerEmail) {
        User seller = getUserByEmail(sellerEmail);
        Book book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .description(request.getDescription())
                .price(request.getPrice())
                .category(request.getCategory())
                .coverImageUrl(request.getCoverImageUrl())
                .stockQuantity(request.getStockQuantity())
                .seller(seller)
                .isActive(true)
                .build();
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest request, String sellerEmail) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        User seller = getUserByEmail(sellerEmail);

        // Sellers can only edit their own books; ADMIN can edit any
        if (!book.getSeller().getId().equals(seller.getId()) &&
                !seller.getRole().name().equals("ADMIN")) {
            throw new AccessDeniedException("You can only edit your own books");
        }

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setDescription(request.getDescription());
        book.setPrice(request.getPrice());
        book.setCategory(request.getCategory());
        book.setCoverImageUrl(request.getCoverImageUrl());
        book.setStockQuantity(request.getStockQuantity());

        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public void deactivateBook(Long id, String userEmail) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        User user = getUserByEmail(userEmail);

        if (!book.getSeller().getId().equals(user.getId()) &&
                !user.getRole().name().equals("ADMIN")) {
            throw new AccessDeniedException("You can only deactivate your own books");
        }

        book.setIsActive(false);
        bookRepository.save(book);
    }

    // Admin: get all books including inactive
    public List<BookResponse> getAllBooksAdmin() {
        return bookRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public BookResponse toResponse(Book book) {
        return BookResponse.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .description(book.getDescription())
                .price(book.getPrice())
                .category(book.getCategory())
                .coverImageUrl(book.getCoverImageUrl())
                .stockQuantity(book.getStockQuantity())
                .averageRating(book.getAverageRating())
                .sellerId(book.getSeller().getId())
                .sellerName(book.getSeller().getFullName())
                .isActive(book.getIsActive())
                .createdAt(book.getCreatedAt())
                .build();
    }
}
