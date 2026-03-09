package com.bookstore.repository;

import com.bookstore.entity.Order;
import com.bookstore.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomerOrderByCreatedAtDesc(User customer);

    @Query("SELECT DISTINCT o FROM Order o JOIN o.items oi WHERE oi.book.seller = :seller ORDER BY o.createdAt DESC")
    List<Order> findOrdersBySeller(@Param("seller") User seller);

    Optional<Order> findByIdAndCustomer(Long id, User customer);
}
