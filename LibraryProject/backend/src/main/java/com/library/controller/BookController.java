package com.library.controller;

import com.library.dto.BookRequest;
import com.library.dto.MessageResponse;
import com.library.dto.ReviewRequest;
import com.library.entity.*;
import com.library.service.BookService;
import com.library.service.FileStorageService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;

@RestController
@RequestMapping("/api/books")
public class BookController {

    @Autowired
    private BookService bookService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<Page<Book>> searchBooks(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "title,asc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort sortOrder = Sort.by(sortParams[1].equalsIgnoreCase("desc") ? 
                                Sort.Direction.DESC : Sort.Direction.ASC, sortParams[0]);
        Pageable pageable = PageRequest.of(page, size, sortOrder);
        
        return ResponseEntity.ok(bookService.searchBooks(keyword, categoryId, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBookById(@PathVariable String id) {
        return bookService.getBookById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> createBook(@Valid @RequestBody BookRequest request) {
        Book book = Book.builder()
                .title(request.getTitle())
                .isbn(request.getIsbn())
                .description(request.getDescription())
                .totalCopies(request.getTotalCopies() != null ? request.getTotalCopies() : 1)
                .isDigital(request.getIsDigital() != null ? request.getIsDigital() : false)
                .isDownloadable(request.getIsDownloadable() != null ? request.getIsDownloadable() : false)
                .coverImagePath(request.getCoverImagePath())
                .pdfFilePath(request.getPdfFilePath())
                .build();
        
        try {
            Book saved = bookService.createBook(book, request.getCategoryId(), request.getPublisherId(), request.getAuthorIds());
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> updateBook(@PathVariable String id, @Valid @RequestBody BookRequest request) {
        Book updatedBook = Book.builder()
                .title(request.getTitle())
                .isbn(request.getIsbn())
                .description(request.getDescription())
                .totalCopies(request.getTotalCopies() != null ? request.getTotalCopies() : 1)
                .isDigital(request.getIsDigital() != null ? request.getIsDigital() : false)
                .isDownloadable(request.getIsDownloadable() != null ? request.getIsDownloadable() : false)
                .coverImagePath(request.getCoverImagePath())
                .pdfFilePath(request.getPdfFilePath())
                .build();

        try {
            Book saved = bookService.updateBook(id, updatedBook, request.getCategoryId(), request.getPublisherId(), request.getAuthorIds());
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> deleteBook(@PathVariable String id) {
        try {
            bookService.deleteBook(id);
            return ResponseEntity.ok(new MessageResponse("Book deleted successfully!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Book Media File Upload
    @PostMapping("/upload")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("type") String type) {
        
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("File is empty."));
        }

        try {
            String folder = type.equalsIgnoreCase("cover") ? "covers" : "ebooks";
            String fileUrl = fileStorageService.storeFile(file, folder);
            
            Map<String, String> response = new HashMap<>();
            response.put("url", fileUrl);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return ResponseEntity.ok(bookService.getAllCategories());
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        return ResponseEntity.ok(bookService.createCategory(category));
    }

    // Authors
    @GetMapping("/authors")
    public ResponseEntity<List<Author>> getAuthors() {
        return ResponseEntity.ok(bookService.getAllAuthors());
    }

    @PostMapping("/authors")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<Author> createAuthor(@RequestBody Author author) {
        return ResponseEntity.ok(bookService.createAuthor(author));
    }

    // Publishers
    @GetMapping("/publishers")
    public ResponseEntity<List<Publisher>> getPublishers() {
        return ResponseEntity.ok(bookService.getAllPublishers());
    }

    @PostMapping("/publishers")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<Publisher> createPublisher(@RequestBody Publisher publisher) {
        return ResponseEntity.ok(bookService.createPublisher(publisher));
    }

    // Reviews
    @PostMapping("/{id}/reviews")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> addReview(
            @PathVariable String id,
            @RequestParam String userId,
            @Valid @RequestBody ReviewRequest request) {
        try {
            BookReview review = bookService.addReview(id, userId, request.getRating(), request.getReviewText());
            return ResponseEntity.ok(review);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<List<BookReview>> getReviews(@PathVariable String id) {
        return ResponseEntity.ok(bookService.getBookReviews(id));
    }

    @GetMapping("/{id}/rating")
    public ResponseEntity<Map<String, Object>> getRating(@PathVariable String id) {
        Double avg = bookService.getAverageRating(id);
        Map<String, Object> res = new HashMap<>();
        res.put("averageRating", avg);
        return ResponseEntity.ok(res);
    }
}
