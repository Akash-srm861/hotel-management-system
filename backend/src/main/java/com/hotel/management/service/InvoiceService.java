package com.hotel.management.service;

import com.hotel.management.model.Guest;
import com.hotel.management.model.Invoice;
import com.hotel.management.model.Room;
import com.hotel.management.repository.GuestRepository;
import com.hotel.management.repository.InvoiceRepository;
import com.hotel.management.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class InvoiceService {
    
    @Autowired
    private InvoiceRepository invoiceRepository;
    
    @Autowired
    private GuestRepository guestRepository;
    
    @Autowired
    private RoomRepository roomRepository;
    
    private static final Double TAX_RATE = 0.10; // 10% tax
    private static final String INVOICE_PREFIX = "INV-";
    
    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }
    
    public Optional<Invoice> getInvoiceById(@org.springframework.lang.NonNull Long id) {
        return invoiceRepository.findById(id);
    }
    
    public Optional<Invoice> getInvoiceByNumber(String invoiceNumber) {
        return invoiceRepository.findByInvoiceNumber(invoiceNumber);
    }
    
    public List<Invoice> getInvoicesByPaymentStatus(String status) {
        return invoiceRepository.findByPaymentStatus(status);
    }
    
    public List<Invoice> getInvoicesByGuestName(String guestName) {
        return invoiceRepository.findByGuestName(guestName);
    }
    
    public List<Invoice> getInvoicesByDateRange(java.time.LocalDate startDate, java.time.LocalDate endDate) {
        return invoiceRepository.findByDateRange(startDate, endDate);
    }
    
    public Double getTotalRevenue() {
        Double revenue = invoiceRepository.getTotalRevenue();
        return revenue != null ? revenue : 0.0;
    }
    
    public Double getRevenueByDateRange(java.time.LocalDate startDate, java.time.LocalDate endDate) {
        Double revenue = invoiceRepository.getRevenueByDateRange(startDate, endDate);
        return revenue != null ? revenue : 0.0;
    }
    
    @Transactional
    public Invoice generateInvoice(@org.springframework.lang.NonNull Long guestId, Double serviceCharges, Double discount, String notes) {
        // Get guest details
        Guest guest = guestRepository.findById(guestId)
                .orElseThrow(() -> new RuntimeException("Guest not found with id: " + guestId));
        
        // Validate guest has a room assigned
        if (guest.getRoomNumber() == null || guest.getRoomNumber().isEmpty()) {
            throw new RuntimeException("Guest has no room assigned");
        }
        
        // Get room details for pricing
        Room room = roomRepository.findByRoomNumber(guest.getRoomNumber())
                .orElseThrow(() -> new RuntimeException("Room not found: " + guest.getRoomNumber()));
        
        // Calculate number of nights
        long nights = ChronoUnit.DAYS.between(guest.getCheckIn(), guest.getCheckOut());
        if (nights <= 0) {
            nights = 1; // Minimum 1 night
        }
        
        // Calculate charges
        Double roomCharges = room.getPrice() * nights;
        if (serviceCharges == null) {
            serviceCharges = 0.0;
        }
        if (discount == null) {
            discount = 0.0;
        }
        
        Double subtotal = roomCharges + serviceCharges - discount;
        Double taxAmount = Math.round(subtotal * TAX_RATE * 100.0) / 100.0;
        Double totalAmount = Math.round((subtotal + taxAmount) * 100.0) / 100.0;
        
        // Generate unique invoice number
        String invoiceNumber = generateInvoiceNumber();
        
        // Create invoice
        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber(invoiceNumber);
        invoice.setGuestName(guest.getName());
        invoice.setGuestEmail(guest.getEmail());
        invoice.setRoomNumber(guest.getRoomNumber());
        invoice.setCheckIn(guest.getCheckIn());
        invoice.setCheckOut(guest.getCheckOut());
        invoice.setRoomCharges(roomCharges);
        invoice.setServiceCharges(serviceCharges);
        invoice.setTaxAmount(taxAmount);
        invoice.setDiscount(discount);
        invoice.setTotalAmount(totalAmount);
        invoice.setPaymentStatus("Pending");
        invoice.setNotes(notes);
        
        return invoiceRepository.save(invoice);
    }
    
    @Transactional
    public Invoice processPayment(@org.springframework.lang.NonNull Long invoiceId, String paymentMethod) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Invoice not found with id: " + invoiceId));
        
        if ("Paid".equalsIgnoreCase(invoice.getPaymentStatus())) {
            throw new RuntimeException("Invoice is already paid");
        }
        
        // Update invoice
        invoice.setPaymentMethod(paymentMethod);
        invoice.setPaymentStatus("Paid");
        invoice.setPaidAt(LocalDateTime.now());
        
        // Find and checkout the guest
        Optional<Guest> guestOpt = guestRepository.findByEmail(invoice.getGuestEmail());
        if (guestOpt.isPresent()) {
            Guest guest = guestOpt.get();
            guest.setStatus("Checked Out");
            guestRepository.save(guest);
            
            // Free up the room
            if (guest.getRoomNumber() != null) {
                Optional<Room> roomOpt = roomRepository.findByRoomNumber(guest.getRoomNumber());
                if (roomOpt.isPresent()) {
                    Room room = roomOpt.get();
                    room.setAvailable(true);
                    roomRepository.save(room);
                }
            }
        }
        
        return invoiceRepository.save(invoice);
    }
    
    @Transactional
    public void deleteInvoice(@org.springframework.lang.NonNull Long id) {
        invoiceRepository.deleteById(id);
    }
    
    private String generateInvoiceNumber() {
        // Generate invoice number: INV-YYYY-XXXXX
        int year = LocalDateTime.now().getYear();
        
        // Find the highest invoice number for this year
        String yearPrefix = INVOICE_PREFIX + year + "-";
        List<Invoice> yearInvoices = invoiceRepository.findAll().stream()
                .filter(inv -> inv.getInvoiceNumber() != null && inv.getInvoiceNumber().startsWith(yearPrefix))
                .toList();
        
        int maxNumber = 0;
        for (Invoice inv : yearInvoices) {
            try {
                String numPart = inv.getInvoiceNumber().substring(yearPrefix.length());
                int num = Integer.parseInt(numPart);
                if (num > maxNumber) {
                    maxNumber = num;
                }
            } catch (Exception e) {
                // Skip invalid invoice numbers
            }
        }
        
        int nextNumber = maxNumber + 1;
        
        return String.format("%s%d-%05d", INVOICE_PREFIX, year, nextNumber);
    }
}
