package com.bookstore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BookshelfResponse {
    private Long id;
    private List<BookshelfItemResponse> items;
}
