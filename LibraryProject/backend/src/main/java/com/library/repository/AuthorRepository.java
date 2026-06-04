package com.library.repository;

import com.library.entity.Author;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuthorRepository extends MongoRepository<Author, String> {
    Optional<Author> findByName(String name);
    List<Author> findByNameContainingIgnoreCase(String keyword);
}
