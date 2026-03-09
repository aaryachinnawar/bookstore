package com.bookstore.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserStatusRequest {

    @NotNull(message = "isActive is required")
    private Boolean isActive;
}
