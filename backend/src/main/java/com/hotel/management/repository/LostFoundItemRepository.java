package com.hotel.management.repository;

import com.hotel.management.model.LostFoundItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LostFoundItemRepository extends JpaRepository<LostFoundItem, Long> {
    
    List<LostFoundItem> findByStatus(String status);
    
    List<LostFoundItem> findByItemType(String itemType);
    
    List<LostFoundItem> findByRoomNumber(String roomNumber);
    
    List<LostFoundItem> findByStatusOrderByCreatedAtDesc(String status);
    
    List<LostFoundItem> findAllByOrderByCreatedAtDesc();
}
