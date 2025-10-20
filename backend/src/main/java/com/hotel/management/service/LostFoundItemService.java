package com.hotel.management.service;

import com.hotel.management.model.LostFoundItem;
import com.hotel.management.repository.LostFoundItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class LostFoundItemService {
    
    @Autowired
    private LostFoundItemRepository lostFoundItemRepository;
    
    public List<LostFoundItem> getAllLostFoundItems() {
        return lostFoundItemRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public Optional<LostFoundItem> getLostFoundItemById(@org.springframework.lang.NonNull Long id) {
        return lostFoundItemRepository.findById(id);
    }
    
    public List<LostFoundItem> getLostFoundItemsByStatus(String status) {
        return lostFoundItemRepository.findByStatusOrderByCreatedAtDesc(status);
    }
    
    public List<LostFoundItem> getLostFoundItemsByType(String itemType) {
        return lostFoundItemRepository.findByItemType(itemType);
    }
    
    public List<LostFoundItem> getLostFoundItemsByRoomNumber(String roomNumber) {
        return lostFoundItemRepository.findByRoomNumber(roomNumber);
    }
    
    @Transactional
    public LostFoundItem createLostFoundItem(LostFoundItem item) {
        return lostFoundItemRepository.save(item);
    }
    
    @Transactional
    public LostFoundItem updateLostFoundItem(@org.springframework.lang.NonNull Long id, LostFoundItem updatedItem) {
        LostFoundItem existingItem = lostFoundItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lost & found item not found with id: " + id));
        
        if (updatedItem.getItemType() != null) {
            existingItem.setItemType(updatedItem.getItemType());
        }
        if (updatedItem.getDescription() != null) {
            existingItem.setDescription(updatedItem.getDescription());
        }
        if (updatedItem.getLocation() != null) {
            existingItem.setLocation(updatedItem.getLocation());
        }
        if (updatedItem.getReporterName() != null) {
            existingItem.setReporterName(updatedItem.getReporterName());
        }
        if (updatedItem.getRoomNumber() != null) {
            existingItem.setRoomNumber(updatedItem.getRoomNumber());
        }
        if (updatedItem.getStatus() != null) {
            existingItem.setStatus(updatedItem.getStatus());
        }
        
        return lostFoundItemRepository.save(existingItem);
    }
    
    @Transactional
    public LostFoundItem updateLostFoundItemStatus(@org.springframework.lang.NonNull Long id, String status) {
        LostFoundItem item = lostFoundItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lost & found item not found with id: " + id));
        
        item.setStatus(status);
        return lostFoundItemRepository.save(item);
    }
    
    @Transactional
    public void deleteLostFoundItem(@org.springframework.lang.NonNull Long id) {
        lostFoundItemRepository.deleteById(id);
    }
}
