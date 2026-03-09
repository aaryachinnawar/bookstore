package com.bookstore.service;

import com.bookstore.dto.request.BookshelfItemRequest;
import com.bookstore.dto.response.BookshelfItemResponse;
import com.bookstore.dto.response.BookshelfResponse;
import com.bookstore.entity.*;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookshelfService {

    private final BookshelfRepository bookshelfRepository;
    private final BookshelfItemRepository bookshelfItemRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BookshelfService(BookshelfRepository bookshelfRepository,
                            BookshelfItemRepository bookshelfItemRepository,
                            BookRepository bookRepository,
                            UserRepository userRepository) {
        this.bookshelfRepository = bookshelfRepository;
        this.bookshelfItemRepository = bookshelfItemRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    public BookshelfResponse getMyBookshelf(String email) {
        Bookshelf shelf = getBookshelfByEmail(email);
        return toResponse(shelf);
    }

    @Transactional
    public BookshelfItemResponse addToBookshelf(BookshelfItemRequest request, String email) {
        Bookshelf shelf = getBookshelfByEmail(email);
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book", request.getBookId()));

        if (bookshelfItemRepository.existsByBookshelfAndBook(shelf, book)) {
            throw new IllegalArgumentException("This book is already on your bookshelf");
        }

        BookshelfItem item = BookshelfItem.builder()
                .bookshelf(shelf)
                .book(book)
                .status(request.getStatus())
                .progressPercent(request.getProgressPercent() != null ? request.getProgressPercent() : 0)
                .build();

        shelf.getItems().add(item);
        bookshelfRepository.save(shelf);

        return toItemResponse(item);
    }

    @Transactional
    public BookshelfItemResponse updateItem(Long itemId, BookshelfItemRequest request, String email) {
        Bookshelf shelf = getBookshelfByEmail(email);
        BookshelfItem item = bookshelfItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Bookshelf item", itemId));

        if (!item.getBookshelf().getId().equals(shelf.getId())) {
            throw new AccessDeniedException("This item does not belong to your bookshelf");
        }

        item.setStatus(request.getStatus());
        if (request.getProgressPercent() != null) {
            item.setProgressPercent(request.getProgressPercent());
        }
        // Auto-complete progress if status is COMPLETED
        if (request.getStatus() == ReadingStatus.COMPLETED) {
            item.setProgressPercent(100);
        }

        return toItemResponse(bookshelfItemRepository.save(item));
    }

    @Transactional
    public void removeFromBookshelf(Long itemId, String email) {
        Bookshelf shelf = getBookshelfByEmail(email);
        BookshelfItem item = bookshelfItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Bookshelf item", itemId));

        if (!item.getBookshelf().getId().equals(shelf.getId())) {
            throw new AccessDeniedException("This item does not belong to your bookshelf");
        }

        shelf.getItems().remove(item);
        bookshelfItemRepository.delete(item);
    }

    private Bookshelf getBookshelfByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookshelfRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Bookshelf not found for user"));
    }

    private BookshelfResponse toResponse(Bookshelf shelf) {
        List<BookshelfItemResponse> items = shelf.getItems().stream()
                .map(this::toItemResponse)
                .collect(Collectors.toList());
        return BookshelfResponse.builder()
                .id(shelf.getId())
                .items(items)
                .build();
    }

    private BookshelfItemResponse toItemResponse(BookshelfItem item) {
        return BookshelfItemResponse.builder()
                .id(item.getId())
                .bookId(item.getBook().getId())
                .bookTitle(item.getBook().getTitle())
                .bookAuthor(item.getBook().getAuthor())
                .bookCoverImageUrl(item.getBook().getCoverImageUrl())
                .bookAverageRating(item.getBook().getAverageRating())
                .status(item.getStatus())
                .progressPercent(item.getProgressPercent())
                .addedAt(item.getAddedAt())
                .build();
    }
}
