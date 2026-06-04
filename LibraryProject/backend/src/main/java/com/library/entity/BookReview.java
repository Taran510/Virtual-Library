package com.library.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.time.LocalDateTime;

@Document(collection = "book_reviews")
@CompoundIndex(name = "user_book_idx", def = "{'user': 1, 'book': 1}", unique = true)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookReview {

    @Id
    private String id;

    @DocumentReference
    private User user;

    @DocumentReference
    private Book book;

    private Integer rating; // 1 to 5

    private String reviewText;

    @CreatedDate
    private LocalDateTime createdAt;
}
