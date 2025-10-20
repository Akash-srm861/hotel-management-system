package com.hotel.management.repository;

import com.hotel.management.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByStatus(String status);
    List<Reservation> findByRoomNumber(String roomNumber);
    List<Reservation> findByCheckInBetween(LocalDate start, LocalDate end);
}
