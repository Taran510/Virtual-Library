package com.library.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.util.Set;

@Getter
@Setter
public class BookRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String isbn;

    private String description;

    @Min(1)
    private Integer totalCopies;

    private Boolean isDigital;

    private Boolean isDownloadable;

    private String categoryId;

    private String publisherId;

    private Set<String> authorIds;

    private String coverImagePath;

    private String pdfFilePath;
}
