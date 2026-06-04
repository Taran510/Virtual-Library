package com.library.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Document(collection = "books")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Book {

    @Id
    private String id;

    private String title;

    private String isbn;

    private String description;

    @Builder.Default
    private Integer totalCopies = 1;

    @Builder.Default
    private Integer availableCopies = 1;

    private String coverImagePath;

    private String pdfFilePath;

    @Builder.Default
    private Boolean isDigital = false;

    @Builder.Default
    private Boolean isDownloadable = false;

    @DocumentReference
    private Category category;

    @DocumentReference
    private Publisher publisher;

    @DocumentReference
    @Builder.Default
    private Set<Author> authors = new HashSet<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
