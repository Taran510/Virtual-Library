package com.library.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "fine_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FineRecord {

    @Id
    private String id;

    @DocumentReference
    private BorrowRecord borrowRecord;

    private BigDecimal fineAmount;

    @Builder.Default
    private Boolean paid = false;

    @CreatedDate
    private LocalDateTime createdAt;

    private LocalDateTime paidAt;
}
