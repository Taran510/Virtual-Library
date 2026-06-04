package com.library.controller;

import com.library.dto.IssueRequest;
import com.library.dto.MessageResponse;
import com.library.entity.BorrowRecord;
import com.library.entity.FineRecord;
import com.library.service.BorrowService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/borrow")
public class BorrowController {

    @Autowired
    private BorrowService borrowService;

    @PostMapping("/checkout")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> checkoutBook(@Valid @RequestBody IssueRequest request) {
        try {
            int loanDays = request.getLoanDays() != null ? request.getLoanDays() : 14;
            BorrowRecord record = borrowService.issueBook(request.getUserId(), request.getBookId(), loanDays);
            return ResponseEntity.ok(record);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/return/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> returnBook(@PathVariable String id) {
        try {
            BorrowRecord record = borrowService.returnBook(id);
            return ResponseEntity.ok(record);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<BorrowRecord>> getUserBorrowHistory(@PathVariable String userId) {
        return ResponseEntity.ok(borrowService.getBorrowHistory(userId));
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<List<BorrowRecord>> getAllActiveLoans() {
        return ResponseEntity.ok(borrowService.getAllActiveBorrows());
    }

    @GetMapping("/overdue")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<List<BorrowRecord>> getOverdueLoans() {
        return ResponseEntity.ok(borrowService.getOverdueBorrows());
    }

    // Fines
    @GetMapping("/fines")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<List<FineRecord>> getAllFines() {
        return ResponseEntity.ok(borrowService.getAllFines());
    }

    @GetMapping("/fines/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<FineRecord>> getUserFines(@PathVariable String userId) {
        return ResponseEntity.ok(borrowService.getUserFines(userId));
    }

    @PostMapping("/fines/{fineId}/pay")
    @PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('LIBRARIAN')")
    public ResponseEntity<?> payFine(@PathVariable String fineId) {
        try {
            borrowService.payFine(fineId);
            return ResponseEntity.ok(new MessageResponse("Fine paid successfully!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
