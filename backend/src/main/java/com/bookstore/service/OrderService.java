package com.bookstore.service;

import com.bookstore.dto.response.OrderItemResponse;
import com.bookstore.dto.response.OrderResponse;
import com.bookstore.entity.*;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository,
                        CartRepository cartRepository,
                        BookRepository bookRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse placeOrder(String email) {
        User customer = getUserByEmail(email);
        Cart cart = cartRepository.findByUser(customer)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cannot place order with an empty cart");
        }

        // Validate stock for all items before committing anything
        for (CartItem cartItem : cart.getItems()) {
            Book book = bookRepository.findByIdAndIsActiveTrue(cartItem.getBook().getId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Book '" + cartItem.getBook().getTitle() + "' is no longer available"));
            if (book.getStockQuantity() < cartItem.getQuantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for '" + book.getTitle() +
                        "'. Available: " + book.getStockQuantity());
            }
        }

        // Build order
        Order order = Order.builder()
                .customer(customer)
                .status(OrderStatus.CONFIRMED)
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Book book = bookRepository.findById(cartItem.getBook().getId()).orElseThrow();

            // Decrement stock
            book.setStockQuantity(book.getStockQuantity() - cartItem.getQuantity());
            bookRepository.save(book);

            // Snapshot price at order time
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .book(book)
                    .quantity(cartItem.getQuantity())
                    .priceAtTime(cartItem.getPriceAtTime())
                    .build();

            order.getItems().add(orderItem);
            total = total.add(cartItem.getPriceAtTime().multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);

        // Clear cart after successful order
        cart.getItems().clear();
        cartRepository.save(cart);

        return toOrderResponse(saved);
    }

    public List<OrderResponse> getMyOrders(String email) {
        User customer = getUserByEmail(email);
        return orderRepository.findByCustomerOrderByCreatedAtDesc(customer)
                .stream().map(this::toOrderResponse).collect(Collectors.toList());
    }

    public OrderResponse getMyOrderById(Long id, String email) {
        User customer = getUserByEmail(email);
        Order order = orderRepository.findByIdAndCustomer(id, customer)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));
        return toOrderResponse(order);
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll()
                .stream().map(this::toOrderResponse).collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));
        order.setStatus(status);
        return toOrderResponse(orderRepository.save(order));
    }

    public List<OrderResponse> getSellerOrders(String email) {
        User seller = getUserByEmail(email);
        return orderRepository.findOrdersBySeller(seller)
                .stream().map(this::toOrderResponse).collect(Collectors.toList());
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public OrderResponse toOrderResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .bookId(item.getBook().getId())
                        .bookTitle(item.getBook().getTitle())
                        .bookCoverImageUrl(item.getBook().getCoverImageUrl())
                        .quantity(item.getQuantity())
                        .priceAtTime(item.getPriceAtTime())
                        .subtotal(item.getPriceAtTime().multiply(BigDecimal.valueOf(item.getQuantity())))
                        .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getFullName())
                .items(items)
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
