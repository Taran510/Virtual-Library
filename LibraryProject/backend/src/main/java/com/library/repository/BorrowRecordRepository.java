package com.library.repository;

import com.library.entity.BorrowRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BorrowRecordRepository extends MongoRepository<BorrowRecord, String> {
    
    List<BorrowRecord> findByUserIdOrderByBorrowDateDesc(String userId);
    
    List<BorrowRecord> findByUserIdAndStatus(String userId, String status);
    
    List<BorrowRecord> findByStatus(String status);
    
    List<BorrowRecord> findByStatusAndDueDateBefore(String status, LocalDateTime now);
    
    long countByStatus(String status);
    
    long countByUserIdAndStatus(String userId, String status);
}
