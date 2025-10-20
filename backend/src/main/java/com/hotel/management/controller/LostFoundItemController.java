package com.hotel.management.controller;

import com.hotel.management.model.LostFoundItem;
import com.hotel.management.service.LostFoundItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lost-found")
@CrossOrigin(origins = "*")
public class LostFoundItemController {
    
    @Autowired
    private LostFoundItemService lostFoundItemService;
    
    @GetMapping
    public ResponseEntity<List<LostFoundItem>> getAllLostFoundItems() {
        try {
            List<LostFoundItem> items = lostFoundItemService.getAllLostFoundItems();
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<LostFoundItem> getLostFoundItemById(@PathVariable @org.springframework.lang.NonNull Long id) {
        try {
            return lostFoundItemService.getLostFoundItemById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<List<LostFoundItem>> getLostFoundItemsByStatus(@PathVariable String status) {
        try {
            List<LostFoundItem> items = lostFoundItemService.getLostFoundItemsByStatus(status);
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/type/{itemType}")
    public ResponseEntity<List<LostFoundItem>> getLostFoundItemsByType(@PathVariable String itemType) {
        try {
            List<LostFoundItem> items = lostFoundItemService.getLostFoundItemsByType(itemType);
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/room/{roomNumber}")
    public ResponseEntity<List<LostFoundItem>> getLostFoundItemsByRoom(@PathVariable String roomNumber) {
        try {
            List<LostFoundItem> items = lostFoundItemService.getLostFoundItemsByRoomNumber(roomNumber);
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping
    public ResponseEntity<?> createLostFoundItem(@RequestBody LostFoundItem item) {
        try {
            LostFoundItem created = lostFoundItemService.createLostFoundItem(item);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create lost & found item: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateLostFoundItem(@PathVariable @org.springframework.lang.NonNull Long id, @RequestBody LostFoundItem item) {
        try {
            LostFoundItem updated = lostFoundItemService.updateLostFoundItem(id, item);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update lost & found item");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateLostFoundItemStatus(@PathVariable @org.springframework.lang.NonNull Long id, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null || status.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Status is required");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }
            
            LostFoundItem updated = lostFoundItemService.updateLostFoundItemStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update status");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLostFoundItem(@PathVariable @org.springframework.lang.NonNull Long id) {
        try {
            lostFoundItemService.deleteLostFoundItem(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete lost & found item");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
