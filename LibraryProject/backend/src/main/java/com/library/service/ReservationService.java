package com.library.service;

import com.library.entity.*;
import com.library.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserService userService;

    public Reservation reserveBook(String userId, String bookId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        if (book.getAvailableCopies() > 0) {
            throw new RuntimeException("Book is currently available for direct borrowing.");
        }

        // Check if there is already an active reservation by the user
        List<Reservation> active = reservationRepository.findByUserIdAndStatus(userId, "PENDING");
        boolean alreadyReserved = active.stream().anyMatch(res -> res.getBook().getId().equals(bookId));
        if (alreadyReserved) {
            throw new RuntimeException("You already have a pending reservation for this book.");
        }

        Reservation reservation = Reservation.builder()
                .user(user)
                .book(book)
                .reservationDate(LocalDateTime.now())
                .expiryDate(LocalDateTime.now().plusDays(7)) // 7-day hold queue window
                .status("PENDING")
                .build();

        Reservation saved = reservationRepository.save(reservation);
        userService.logActivity(userId, "BOOK_RESERVE", "Reserved book: " + book.getTitle(), "127.0.0.1");
        return saved;
    }

    public Reservation cancelReservation(String reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        if (!"PENDING".equals(reservation.getStatus())) {
            throw new RuntimeException("Reservation cannot be cancelled in its current state.");
        }

        reservation.setStatus("CANCELLED");
        Reservation saved = reservationRepository.save(reservation);
        userService.logActivity(reservation.getUser().getId(), "BOOK_RESERVE_CANCEL", "Cancelled reservation for book: " + reservation.getBook().getTitle(), "127.0.0.1");
        return saved;
    }

    public List<Reservation> getUserReservations(String userId) {
        return reservationRepository.findByUserIdOrderByReservationDateDesc(userId);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    // Cron job to auto-expire reservations (runs every hour)
    @Scheduled(cron = "0 0 * * * *")
    public void autoExpireReservations() {
        List<Reservation> expired = reservationRepository.findByStatusAndExpiryDateBefore("PENDING", LocalDateTime.now());
        for (Reservation res : expired) {
            res.setStatus("EXPIRED");
            reservationRepository.save(res);
            userService.logActivity(res.getUser().getId(), "BOOK_RESERVE_EXPIRE", "Hold expired for book: " + res.getBook().getTitle(), "127.0.0.1");
        }
    }
}
