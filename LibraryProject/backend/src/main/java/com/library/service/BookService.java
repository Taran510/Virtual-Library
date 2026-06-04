package com.library.service;

import com.library.entity.*;
import com.library.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private AuthorRepository authorRepository;

    @Autowired
    private PublisherRepository publisherRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BookReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    public Book createBook(Book book, String categoryId, String publisherId, Set<String> authorIds) {
        if (bookRepository.findByIsbn(book.getIsbn()).isPresent()) {
            throw new RuntimeException("Book with ISBN " + book.getIsbn() + " already exists.");
        }

        // Set Category
        if (categoryId != null && !categoryId.trim().isEmpty()) {
            Category category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            book.setCategory(category);
        }

        // Set Publisher
        if (publisherId != null && !publisherId.trim().isEmpty()) {
            Publisher publisher = publisherRepository.findById(publisherId)
                    .orElseThrow(() -> new RuntimeException("Publisher not found"));
            book.setPublisher(publisher);
        }

        // Set Authors
        if (authorIds != null && !authorIds.isEmpty()) {
            Set<Author> authors = new HashSet<>();
            authorRepository.findAllById(authorIds).forEach(authors::add);
            book.setAuthors(authors);
        }

        book.setAvailableCopies(book.getTotalCopies());
        return bookRepository.save(book);
    }

    public Book updateBook(String id, Book updatedBook, String categoryId, String publisherId, Set<String> authorIds) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        book.setTitle(updatedBook.getTitle());
        book.setIsbn(updatedBook.getIsbn());
        book.setDescription(updatedBook.getDescription());
        
        // Adjust available copies based on total change
        int totalDiff = updatedBook.getTotalCopies() - book.getTotalCopies();
        book.setTotalCopies(updatedBook.getTotalCopies());
        book.setAvailableCopies(Math.max(0, book.getAvailableCopies() + totalDiff));

        book.setIsDigital(updatedBook.getIsDigital());
        book.setIsDownloadable(updatedBook.getIsDownloadable());
        
        if (updatedBook.getCoverImagePath() != null) {
            book.setCoverImagePath(updatedBook.getCoverImagePath());
        }
        if (updatedBook.getPdfFilePath() != null) {
            book.setPdfFilePath(updatedBook.getPdfFilePath());
        }

        if (categoryId != null && !categoryId.trim().isEmpty()) {
            Category category = categoryRepository.findById(categoryId).orElse(null);
            book.setCategory(category);
        } else {
            book.setCategory(null);
        }
        if (publisherId != null && !publisherId.trim().isEmpty()) {
            Publisher publisher = publisherRepository.findById(publisherId).orElse(null);
            book.setPublisher(publisher);
        } else {
            book.setPublisher(null);
        }
        if (authorIds != null) {
            Set<Author> authors = new HashSet<>();
            authorRepository.findAllById(authorIds).forEach(authors::add);
            book.setAuthors(authors);
        }

        return bookRepository.save(book);
    }

    public void deleteBook(String id) {
        bookRepository.deleteById(id);
    }

    public Optional<Book> getBookById(String id) {
        return bookRepository.findById(id);
    }

    public Page<Book> searchBooks(String keyword, String categoryId, Pageable pageable) {
        Query query = new Query();

        // Category filter
        if (categoryId != null && !categoryId.trim().isEmpty()) {
            query.addCriteria(Criteria.where("category").is(categoryId));
        }

        // Keyword filter
        if (keyword != null && !keyword.trim().isEmpty()) {
            List<Criteria> orCriterias = new ArrayList<>();
            orCriterias.add(Criteria.where("title").regex(keyword, "i"));
            orCriterias.add(Criteria.where("isbn").regex(keyword, "i"));

            // To search by author name, we find authors matching name first
            List<Author> authors = authorRepository.findByNameContainingIgnoreCase(keyword);
            if (!authors.isEmpty()) {
                List<String> authorIds = authors.stream()
                        .map(Author::getId)
                        .toList();
                orCriterias.add(Criteria.where("authors").in(authorIds));
            }

            query.addCriteria(new Criteria().orOperator(orCriterias.toArray(new Criteria[0])));
        }

        long total = mongoTemplate.count(query, Book.class);
        query.with(pageable);
        List<Book> books = mongoTemplate.find(query, Book.class);

        return new PageImpl<>(books, pageable, total);
    }

    // Categories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    // Authors
    public List<Author> getAllAuthors() {
        return authorRepository.findAll();
    }

    public Author createAuthor(Author author) {
        return authorRepository.save(author);
    }

    // Publishers
    public List<Publisher> getAllPublishers() {
        return publisherRepository.findAll();
    }

    public Publisher createPublisher(Publisher publisher) {
        return publisherRepository.save(publisher);
    }

    // Book Reviews
    public BookReview addReview(String bookId, String userId, Integer rating, String text) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<BookReview> existing = reviewRepository.findByUserIdAndBookId(userId, bookId);
        if (existing.isPresent()) {
            BookReview review = existing.get();
            review.setRating(rating);
            review.setReviewText(text);
            return reviewRepository.save(review);
        }

        BookReview review = BookReview.builder()
                .book(book)
                .user(user)
                .rating(rating)
                .reviewText(text)
                .build();
        return reviewRepository.save(review);
    }

    public List<BookReview> getBookReviews(String bookId) {
        return reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId);
    }

    public Double getAverageRating(String bookId) {
        List<BookReview> reviews = reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId);
        if (reviews.isEmpty()) {
            return 0.0;
        }
        return reviews.stream()
                .mapToInt(BookReview::getRating)
                .average()
                .orElse(0.0);
    }
}
