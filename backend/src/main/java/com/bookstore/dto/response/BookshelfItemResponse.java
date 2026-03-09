package com.bookstore.dto.response;

import com.bookstore.entity.ReadingStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BookshelfItemResponse {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookAuthor;
    private String bookCoverImageUrl;
    private Double bookAverageRating;
    private ReadingStatus status;
    private Integer progressPercent;
    private LocalDateTime addedAt;
}
