package com.bookstore.dto.request;

import com.bookstore.entity.ReadingStatus;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BookshelfItemRequest {

    @NotNull(message = "Book ID is required")
    private Long bookId;

    @NotNull(message = "Reading status is required")
    private ReadingStatus status;

    @Min(value = 0, message = "Progress cannot be less than 0")
    @Max(value = 100, message = "Progress cannot exceed 100")
    private Integer progressPercent = 0;
}
