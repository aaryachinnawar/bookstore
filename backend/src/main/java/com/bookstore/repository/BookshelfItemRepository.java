package com.bookstore.repository;

import com.bookstore.entity.Book;
import com.bookstore.entity.Bookshelf;
import com.bookstore.entity.BookshelfItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BookshelfItemRepository extends JpaRepository<BookshelfItem, Long> {
    Optional<BookshelfItem> findByBookshelfAndBook(Bookshelf bookshelf, Book book);
    boolean existsByBookshelfAndBook(Bookshelf bookshelf, Book book);
}
