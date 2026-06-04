package com.library.repository;

import com.library.entity.Publisher;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PublisherRepository extends MongoRepository<Publisher, String> {
    Optional<Publisher> findByName(String name);
}
