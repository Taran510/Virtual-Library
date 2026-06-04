package com.library.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewRequest {
    @Min(1)
    @Max(5)
    private Integer rating;

    private String reviewText;
}
