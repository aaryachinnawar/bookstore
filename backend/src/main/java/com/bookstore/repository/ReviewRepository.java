package com.bookstore.repository;

import com.bookstore.entity.Book;
import com.bookstore.entity.Review;
import com.bookstore.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByBookOrderByCreatedAtDesc(Book book);
    boolean existsByBookAndCustomer(Book book, User customer);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.book = :book")
    Double calculateAverageRating(@Param("book") Book book);
}
