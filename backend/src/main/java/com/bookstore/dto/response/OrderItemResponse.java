package com.bookstore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class OrderItemResponse {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookCoverImageUrl;
    private Integer quantity;
    private BigDecimal priceAtTime;
    private BigDecimal subtotal;
}
