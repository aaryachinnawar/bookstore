package com.bookstore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class BookResponse {
    private Long id;
    private String title;
    private String author;
    private String description;
    private BigDecimal price;
    private String category;
    private String coverImageUrl;
    private Integer stockQuantity;
    private Double averageRating;
    private Long sellerId;
    private String sellerName;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
