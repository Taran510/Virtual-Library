package com.library.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.time.LocalDateTime;

@Document(collection = "reservations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reservation {

    @Id
    private String id;

    @DocumentReference
    private User user;

    @DocumentReference
    private Book book;

    private LocalDateTime reservationDate;

    private LocalDateTime expiryDate;

    @Builder.Default
    private String status = "PENDING"; // PENDING, COMPLETED, EXPIRED, CANCELLED
}
