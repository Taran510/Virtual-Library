package com.library.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IssueRequest {
    @NotBlank
    private String userId;

    @NotBlank
    private String bookId;

    @Min(1)
    private Integer loanDays;
}
