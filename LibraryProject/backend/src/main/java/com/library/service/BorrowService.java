package com.library.service;

import com.library.entity.*;
import com.library.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class BorrowService {

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FineRecordRepository fineRecordRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserService userService;

    private static final BigDecimal DAILY_FINE_RATE = new BigDecimal("0.50");

    public BorrowRecord issueBook(String userId, String bookId, int loanDays) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Check for unpaid fines
        List<FineRecord> userFines = fineRecordRepository.findByBorrowRecordUserIdOrderByCreatedAtDesc(userId);
        boolean hasUnpaidFines = userFines.stream().anyMatch(fine -> !fine.getPaid());
        if (hasUnpaidFines) {
            throw new RuntimeException("Cannot checkout book. Student has outstanding unpaid fines.");
        }

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book is currently unavailable. Please reserve instead.");
        }

        // Check if user already has an active borrow for the same book
        List<BorrowRecord> active = borrowRecordRepository.findByUserIdAndStatus(userId, "BORROWED");
        boolean alreadyBorrowed = active.stream().anyMatch(rec -> rec.getBook().getId().equals(bookId));
        if (alreadyBorrowed) {
            throw new RuntimeException("You have already checked out a copy of this book.");
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        BorrowRecord record = BorrowRecord.builder()
                .user(user)
                .book(book)
                .borrowDate(LocalDateTime.now())
                .dueDate(LocalDateTime.now().plusDays(loanDays))
                .status("BORROWED")
                .build();

        BorrowRecord saved = borrowRecordRepository.save(record);
        
        userService.logActivity(userId, "BOOK_CHECKOUT", "Borrowed book: " + book.getTitle(), "127.0.0.1");
        return saved;
    }

    public BorrowRecord returnBook(String borrowId) {
        BorrowRecord record = borrowRecordRepository.findById(borrowId)
                .orElseThrow(() -> new RuntimeException("Borrow record not found"));

        if (!"BORROWED".equals(record.getStatus()) && !"OVERDUE".equals(record.getStatus())) {
            throw new RuntimeException("Book has already been returned.");
        }

        LocalDateTime returnTime = LocalDateTime.now();
        record.setReturnDate(returnTime);
        record.setStatus("RETURNED");

        Book book = record.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        borrowRecordRepository.save(record);

        // Check if overdue to calculate fines
        if (returnTime.isAfter(record.getDueDate())) {
            long overdueDays = Duration.between(record.getDueDate(), returnTime).toDays();
            if (overdueDays > 0) {
                BigDecimal fineVal = DAILY_FINE_RATE.multiply(new BigDecimal(overdueDays));
                FineRecord fineRecord = FineRecord.builder()
                        .borrowRecord(record)
                        .fineAmount(fineVal)
                        .paid(false)
                        .build();
                fineRecordRepository.save(fineRecord);
                
                // Create overdue notification
                Notification notif = Notification.builder()
                        .user(record.getUser())
                        .title("Overdue Book Fine Incurred")
                        .message("You returned '" + book.getTitle() + "' " + overdueDays + " day(s) late. A fine of \u20B9" + fineVal + " has been added.")
                        .isRead(false)
                        .build();
                notificationRepository.save(notif);
            }
        }

        userService.logActivity(record.getUser().getId(), "BOOK_RETURN", "Returned book: " + book.getTitle(), "127.0.0.1");

        // Reservation check - Check if someone is waiting for this book
        List<Reservation> waitingList = reservationRepository.findByBookIdAndStatusOrderByReservationDateAsc(book.getId(), "PENDING");
        if (!waitingList.isEmpty()) {
            Reservation firstReserved = waitingList.get(0);
            firstReserved.setStatus("COMPLETED");
            reservationRepository.save(firstReserved);

            // Notify user that the book is available
            Notification notif = Notification.builder()
                    .user(firstReserved.getUser())
                    .title("Reserved Book Available")
                    .message("The book '" + book.getTitle() + "' you reserved is now available. Please pick it up within 3 days.")
                    .isRead(false)
                    .build();
            notificationRepository.save(notif);
        }

        return record;
    }

    public List<BorrowRecord> getBorrowHistory(String userId) {
        return borrowRecordRepository.findByUserIdOrderByBorrowDateDesc(userId);
    }

    public List<BorrowRecord> getActiveBorrows(String userId) {
        return borrowRecordRepository.findByUserIdAndStatus(userId, "BORROWED");
    }

    public List<BorrowRecord> getAllActiveBorrows() {
        return borrowRecordRepository.findByStatus("BORROWED");
    }

    public List<BorrowRecord> getOverdueBorrows() {
        return borrowRecordRepository.findByStatusAndDueDateBefore("BORROWED", LocalDateTime.now());
    }

    public void payFine(String fineId) {
        FineRecord fine = fineRecordRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine record not found"));
        
        fine.setPaid(true);
        fine.setPaidAt(LocalDateTime.now());
        fineRecordRepository.save(fine);

        userService.logActivity(fine.getBorrowRecord().getUser().getId(), "FINE_PAY", "Paid fine of \u20B9" + fine.getFineAmount(), "127.0.0.1");
    }

    public List<FineRecord> getUserFines(String userId) {
        return fineRecordRepository.findByBorrowRecordUserIdOrderByCreatedAtDesc(userId);
    }

    public List<FineRecord> getAllFines() {
        return fineRecordRepository.findAll();
    }
}
