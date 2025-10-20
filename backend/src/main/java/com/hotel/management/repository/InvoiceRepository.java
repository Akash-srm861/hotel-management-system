package com.hotel.management.repository;

import com.hotel.management.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    
    List<Invoice> findByPaymentStatus(String paymentStatus);
    
    List<Invoice> findByGuestName(String guestName);
    
    @Query("SELECT i FROM Invoice i WHERE i.createdAt >= :startDate AND i.createdAt < :endDate")
    List<Invoice> findByDateRange(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT SUM(i.totalAmount) FROM Invoice i WHERE i.paymentStatus = 'Paid'")
    Double getTotalRevenue();
    
    @Query("SELECT SUM(i.totalAmount) FROM Invoice i WHERE i.paymentStatus = 'Paid' AND i.paidAt >= :startDate AND i.paidAt < :endDate")
    Double getRevenueByDateRange(LocalDate startDate, LocalDate endDate);
}
