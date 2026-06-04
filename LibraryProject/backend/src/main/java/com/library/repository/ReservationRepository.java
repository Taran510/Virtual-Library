package com.library.repository;

import com.library.entity.Reservation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends MongoRepository<Reservation, String> {
    
    List<Reservation> findByUserIdOrderByReservationDateDesc(String userId);
    
    List<Reservation> findByUserIdAndStatus(String userId, String status);
    
    List<Reservation> findByBookIdAndStatusOrderByReservationDateAsc(String bookId, String status);
    
    List<Reservation> findByStatusAndExpiryDateBefore(String status, LocalDateTime now);
    
    long countByStatus(String status);
}
