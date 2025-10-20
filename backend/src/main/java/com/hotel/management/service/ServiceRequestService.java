package com.hotel.management.service;

import com.hotel.management.model.ServiceRequest;
import com.hotel.management.repository.ServiceRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ServiceRequestService {
    
    @Autowired
    private ServiceRequestRepository serviceRequestRepository;
    
    public List<ServiceRequest> getAllServiceRequests() {
        return serviceRequestRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public Optional<ServiceRequest> getServiceRequestById(@org.springframework.lang.NonNull Long id) {
        return serviceRequestRepository.findById(id);
    }
    
    public List<ServiceRequest> getServiceRequestsByStatus(String status) {
        return serviceRequestRepository.findByStatusOrderByCreatedAtDesc(status);
    }
    
    public List<ServiceRequest> getServiceRequestsByRoomNumber(String roomNumber) {
        return serviceRequestRepository.findByRoomNumber(roomNumber);
    }
    
    public List<ServiceRequest> getServiceRequestsByGuestName(String guestName) {
        return serviceRequestRepository.findByGuestName(guestName);
    }
    
    public List<ServiceRequest> getServiceRequestsByType(String serviceType) {
        return serviceRequestRepository.findByServiceType(serviceType);
    }
    
    @Transactional
    public ServiceRequest createServiceRequest(ServiceRequest serviceRequest) {
        return serviceRequestRepository.save(serviceRequest);
    }
    
    @Transactional
    public ServiceRequest updateServiceRequest(@org.springframework.lang.NonNull Long id, ServiceRequest updatedRequest) {
        ServiceRequest existingRequest = serviceRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service request not found with id: " + id));
        
        if (updatedRequest.getGuestName() != null) {
            existingRequest.setGuestName(updatedRequest.getGuestName());
        }
        if (updatedRequest.getRoomNumber() != null) {
            existingRequest.setRoomNumber(updatedRequest.getRoomNumber());
        }
        if (updatedRequest.getServiceType() != null) {
            existingRequest.setServiceType(updatedRequest.getServiceType());
        }
        if (updatedRequest.getDescription() != null) {
            existingRequest.setDescription(updatedRequest.getDescription());
        }
        if (updatedRequest.getStatus() != null) {
            existingRequest.setStatus(updatedRequest.getStatus());
        }
        
        return serviceRequestRepository.save(existingRequest);
    }
    
    @Transactional
    public ServiceRequest updateServiceRequestStatus(@org.springframework.lang.NonNull Long id, String status) {
        ServiceRequest request = serviceRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service request not found with id: " + id));
        
        request.setStatus(status);
        return serviceRequestRepository.save(request);
    }
    
    @Transactional
    public void deleteServiceRequest(@org.springframework.lang.NonNull Long id) {
        serviceRequestRepository.deleteById(id);
    }
}
