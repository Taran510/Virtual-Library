package com.library.config;

import com.library.entity.Author;
import com.library.entity.Category;
import com.library.entity.Publisher;
import com.library.entity.Role;
import com.library.entity.User;
import com.library.repository.AuthorRepository;
import com.library.repository.CategoryRepository;
import com.library.repository.PublisherRepository;
import com.library.repository.RoleRepository;
import com.library.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository,
                          RoleRepository roleRepository,
                          CategoryRepository categoryRepository,
                          AuthorRepository authorRepository,
                          PublisherRepository publisherRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.categoryRepository = categoryRepository;
        this.authorRepository = authorRepository;
        this.publisherRepository = publisherRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles if they don't exist
        Role adminRole = seedRoleIfNotFound("ROLE_SUPER_ADMIN");
        Role librarianRole = seedRoleIfNotFound("ROLE_LIBRARIAN");
        Role studentRole = seedRoleIfNotFound("ROLE_STUDENT");

        // 2. Seed default users
        seedUserIfNotFound("admin", "admin@library.com", "password123", "System", "Administrator", adminRole);
        seedUserIfNotFound("librarian", "librarian@library.com", "password123", "Jane", "Librarian", librarianRole);
        seedUserIfNotFound("student", "student@library.com", "password123", "Alex", "Student", studentRole);

        // 3. Seed default book metadata
        seedCategoryIfNotFound("Computer Science", "Books on programming, architecture, and software design.");
        seedCategoryIfNotFound("Mathematics", "Books on mathematics, statistics, and logic.");
        seedCategoryIfNotFound("Literature", "Fiction, poetry, and literary classics.");

        seedAuthorIfNotFound("Robert C. Martin", "Author of Clean Code and software craftsmanship books.");
        seedAuthorIfNotFound("Martin Kleppmann", "Author of Designing Data-Intensive Applications.");
        seedAuthorIfNotFound("Kent Beck", "Author of Test-Driven Development and software practice books.");

        seedPublisherIfNotFound("Prentice Hall", "A leading publisher of computer science literature.");
        seedPublisherIfNotFound("O'Reilly Media", "Technical books and resources for developers.");
        seedPublisherIfNotFound("Pearson", "Global provider of education content and services.");
    }

    private Role seedRoleIfNotFound(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
    }

    private void seedUserIfNotFound(String username, String email, String password, String firstName, String lastName, Role role) {
        if (userRepository.findByUsername(username).isEmpty()) {
            Set<Role> roles = new HashSet<>();
            roles.add(role);
            
            User user = User.builder()
                    .username(username)
                    .email(email)
                    .password(passwordEncoder.encode(password))
                    .firstName(firstName)
                    .lastName(lastName)
                    .enabled(true)
                    .emailVerified(true)
                    .roles(roles)
                    .build();
            userRepository.save(user);
        }
    }

    private void seedCategoryIfNotFound(String name, String description) {
        if (categoryRepository.findByName(name).isEmpty()) {
            categoryRepository.save(Category.builder()
                    .name(name)
                    .description(description)
                    .build());
        }
    }

    private void seedAuthorIfNotFound(String name, String biography) {
        if (authorRepository.findByName(name).isEmpty()) {
            authorRepository.save(Author.builder()
                    .name(name)
                    .biography(biography)
                    .build());
        }
    }

    private void seedPublisherIfNotFound(String name, String address) {
        if (publisherRepository.findByName(name).isEmpty()) {
            publisherRepository.save(Publisher.builder()
                    .name(name)
                    .address(address)
                    .phone("N/A")
                    .build());
        }
    }
}
