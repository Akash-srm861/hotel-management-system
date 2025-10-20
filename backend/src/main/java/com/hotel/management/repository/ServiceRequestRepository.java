package com.hotel.management.repository;

import com.hotel.management.model.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    
    List<ServiceRequest> findByStatus(String status);
    
    List<ServiceRequest> findByRoomNumber(String roomNumber);
    
    List<ServiceRequest> findByGuestName(String guestName);
    
    List<ServiceRequest> findByServiceType(String serviceType);
    
    List<ServiceRequest> findByStatusOrderByCreatedAtDesc(String status);
    
    List<ServiceRequest> findAllByOrderByCreatedAtDesc();
}
