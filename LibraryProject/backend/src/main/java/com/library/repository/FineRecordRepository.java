package com.library.repository;

import com.library.entity.FineRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FineRecordRepository extends MongoRepository<FineRecord, String> {
    
    List<FineRecord> findByBorrowRecordUserIdOrderByCreatedAtDesc(String userId);
    
    List<FineRecord> findByPaid(Boolean paid);
}
