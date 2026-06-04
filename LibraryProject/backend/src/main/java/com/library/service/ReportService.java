package com.library.service;

import com.library.entity.Book;
import com.library.entity.BorrowRecord;
import com.library.entity.FineRecord;
import com.library.repository.BookRepository;
import com.library.repository.BorrowRecordRepository;
import com.library.repository.FineRecordRepository;
import com.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    @Autowired
    private FineRecordRepository fineRecordRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalBooks = bookRepository.count();
        long totalUsers = userRepository.count();
        long activeLoans = borrowRecordRepository.countByStatus("BORROWED");
        long overdueLoans = borrowRecordRepository.countByStatus("OVERDUE");
        
        BigDecimal collectedFines = fineRecordRepository.findByPaid(true).stream()
                .map(FineRecord::getFineAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal pendingFines = fineRecordRepository.findByPaid(false).stream()
                .map(FineRecord::getFineAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.put("totalBooks", totalBooks);
        stats.put("totalUsers", totalUsers);
        stats.put("activeLoans", activeLoans);
        stats.put("overdueLoans", overdueLoans);
        stats.put("collectedFines", collectedFines);
        stats.put("pendingFines", pendingFines);

        // Compute popular books raw using in-memory streams
        List<BorrowRecord> records = borrowRecordRepository.findAll();
        
        Map<Book, Long> counts = records.stream()
                .filter(r -> r.getBook() != null)
                .collect(Collectors.groupingBy(BorrowRecord::getBook, Collectors.counting()));
                
        List<Object[]> popularBooksRaw = counts.entrySet().stream()
                .sorted(Map.Entry.<Book, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> new Object[]{entry.getKey().getId(), entry.getKey().getTitle(), entry.getValue()})
                .toList();

        List<Map<String, Object>> popularBooks = new ArrayList<>();
        for (Object[] row : popularBooksRaw) {
            Map<String, Object> b = new HashMap<>();
            b.put("bookId", row[0]);
            b.put("title", row[1]);
            b.put("borrowCount", row[2]);
            popularBooks.add(b);
        }
        stats.put("popularBooks", popularBooks);

        // Compute popular categories raw using in-memory streams
        Map<String, Long> categoryCounts = records.stream()
                .filter(r -> r.getBook() != null && r.getBook().getCategory() != null)
                .collect(Collectors.groupingBy(r -> r.getBook().getCategory().getName(), Collectors.counting()));
                
        List<Object[]> popularCategoriesRaw = categoryCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> new Object[]{entry.getKey(), entry.getValue()})
                .toList();

        List<Map<String, Object>> popularCategories = new ArrayList<>();
        for (Object[] row : popularCategoriesRaw) {
            Map<String, Object> cat = new HashMap<>();
            cat.put("category", row[0]);
            cat.put("borrowCount", row[1]);
            popularCategories.add(cat);
        }
        stats.put("popularCategories", popularCategories);

        return stats;
    }
}
