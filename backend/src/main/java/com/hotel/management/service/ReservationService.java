package com.hotel.management.service;

import com.hotel.management.model.Reservation;
import com.hotel.management.repository.ReservationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class ReservationService {
    
    @Autowired
    private ReservationRepository reservationRepository;
    
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }
    
    public Optional<Reservation> getReservationById(Long id) {
        return reservationRepository.findById(id);
    }
    
    public Reservation createReservation(Reservation reservation) {
        reservation.setCreatedAt(LocalDate.now());
        return reservationRepository.save(reservation);
    }
    
    public Reservation updateReservation(Long id, Reservation reservationDetails) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found with id: " + id));
        
        reservation.setGuestName(reservationDetails.getGuestName());
        reservation.setEmail(reservationDetails.getEmail());
        reservation.setPhone(reservationDetails.getPhone());
        reservation.setRoomNumber(reservationDetails.getRoomNumber());
        reservation.setCheckIn(reservationDetails.getCheckIn());
        reservation.setCheckOut(reservationDetails.getCheckOut());
        reservation.setStatus(reservationDetails.getStatus());
        reservation.setTotalAmount(reservationDetails.getTotalAmount());
        
        return reservationRepository.save(reservation);
    }
    
    public void deleteReservation(Long id) {
        reservationRepository.deleteById(id);
    }
    
    public List<Reservation> getReservationsByStatus(String status) {
        return reservationRepository.findByStatus(status);
    }
    
    public List<Reservation> getReservationsByDateRange(LocalDate start, LocalDate end) {
        return reservationRepository.findByCheckInBetween(start, end);
    }
}
