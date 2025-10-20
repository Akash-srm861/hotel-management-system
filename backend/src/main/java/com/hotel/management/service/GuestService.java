package com.hotel.management.service;

import com.hotel.management.model.Guest;
import com.hotel.management.model.Room;
import com.hotel.management.repository.GuestRepository;
import com.hotel.management.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class GuestService {
    
    @Autowired
    private GuestRepository guestRepository;
    
    @Autowired
    private RoomRepository roomRepository;
    
    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }
    
    public Optional<Guest> getGuestById(Long id) {
        return guestRepository.findById(id);
    }
    
    @Transactional
    public Guest createGuest(Guest guest) {
        // Check for duplicate email
        if (guestRepository.findByEmail(guest.getEmail()).isPresent()) {
            throw new RuntimeException("Guest with email " + guest.getEmail() + " already exists");
        }
        
        // If guest is being checked in and assigned a room, mark room as unavailable
        if (guest.getRoomNumber() != null && !guest.getRoomNumber().isEmpty()) {
            if ("Checked In".equalsIgnoreCase(guest.getStatus())) {
                updateRoomAvailability(guest.getRoomNumber(), false);
            }
        }
        
        return guestRepository.save(guest);
    }
    
    @Transactional
    public Guest updateGuest(Long id, Guest guestDetails) {
        Guest guest = guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found with id: " + id));
        
        String oldRoomNumber = guest.getRoomNumber();
        String oldStatus = guest.getStatus();
        String newRoomNumber = guestDetails.getRoomNumber();
        String newStatus = guestDetails.getStatus();
        
        // Update guest details
        guest.setName(guestDetails.getName());
        guest.setEmail(guestDetails.getEmail());
        guest.setPhone(guestDetails.getPhone());
        guest.setRoomNumber(newRoomNumber);
        guest.setCheckIn(guestDetails.getCheckIn());
        guest.setCheckOut(guestDetails.getCheckOut());
        guest.setStatus(newStatus);
        
        // Handle room availability changes
        handleRoomAvailabilityChange(oldRoomNumber, oldStatus, newRoomNumber, newStatus);
        
        return guestRepository.save(guest);
    }
    
    @Transactional
    public void deleteGuest(Long id) {
        Guest guest = guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found with id: " + id));
        
        // Free up the room if guest was checked in
        if (guest.getRoomNumber() != null && "Checked In".equalsIgnoreCase(guest.getStatus())) {
            updateRoomAvailability(guest.getRoomNumber(), true);
        }
        
        guestRepository.deleteById(id);
    }
    
    public List<Guest> getGuestsByStatus(String status) {
        return guestRepository.findByStatus(status);
    }
    
    @Transactional
    public Guest checkoutGuest(Long id) {
        Guest guest = guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found with id: " + id));
        
        // Mark guest as checked out
        guest.setStatus("Checked Out");
        
        // Free up the room
        if (guest.getRoomNumber() != null) {
            updateRoomAvailability(guest.getRoomNumber(), true);
        }
        
        return guestRepository.save(guest);
    }
    
    private void handleRoomAvailabilityChange(String oldRoomNumber, String oldStatus, 
                                               String newRoomNumber, String newStatus) {
        // If room changed or status changed
        boolean oldCheckedIn = "Checked In".equalsIgnoreCase(oldStatus);
        boolean newCheckedIn = "Checked In".equalsIgnoreCase(newStatus);
        
        // Free old room if it was occupied
        if (oldRoomNumber != null && !oldRoomNumber.isEmpty() && oldCheckedIn) {
            if (!oldRoomNumber.equals(newRoomNumber) || !newCheckedIn) {
                updateRoomAvailability(oldRoomNumber, true);
            }
        }
        
        // Occupy new room if checking in
        if (newRoomNumber != null && !newRoomNumber.isEmpty() && newCheckedIn) {
            if (!newRoomNumber.equals(oldRoomNumber) || !oldCheckedIn) {
                updateRoomAvailability(newRoomNumber, false);
            }
        }
    }
    
    private void updateRoomAvailability(String roomNumber, boolean available) {
        Optional<Room> roomOpt = roomRepository.findByRoomNumber(roomNumber);
        if (roomOpt.isPresent()) {
            Room room = roomOpt.get();
            room.setAvailable(available);
            roomRepository.save(room);
        }
    }
}
