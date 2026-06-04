package com.library.repository;

import com.library.entity.Role;
import com.library.entity.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByVerificationToken(String token);
    Optional<User> findByResetPasswordToken(String token);
    
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    
    List<User> findByRolesContaining(Role role);
}
