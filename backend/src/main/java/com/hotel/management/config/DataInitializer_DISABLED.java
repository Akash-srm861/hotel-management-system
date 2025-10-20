package com.hotel.management.config;

import com.hotel.management.model.User;
import com.hotel.management.repository.GuestRepository;
import com.hotel.management.repository.ReservationRepository;
import com.hotel.management.repository.RoomRepository;
import com.hotel.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * DataInitializer - DISABLED
 * This was causing the application to shut down immediately after startup.
 * Users should be created via SQL or the API endpoint.
 */
public class DataInitializer_DISABLED implements CommandLineRunner {
    
    @Autowired
    private RoomRepository roomRepository;
    
    @Autowired
    private GuestRepository guestRepository;
    
    @Autowired
    private ReservationRepository reservationRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Override
    public void run(String... args) {
        try {
            System.out.println("🔄 Starting database initialization...");
            
            // Initialize default users if they don't exist
            long userCount = userRepository.count();
            System.out.println("📊 Current user count: " + userCount);
            
            if (userCount == 0) {
                System.out.println("👥 No users found, initializing default users...");
                initializeUsers();
            } else {
                System.out.println("✅ Users already exist, skipping initialization");
            }
            
            System.out.println("✅ Database initialization complete");
        } catch (Exception e) {
            System.err.println("⚠️  Error during database initialization: " + e.getMessage());
            e.printStackTrace();
            // Don't throw the exception - allow the application to start
        }
    }
    
    private void initializeUsers() {
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword("admin123");
        admin.setRole("Admin");
        admin.setFullName("System Administrator");
        admin.setEmail("admin@hotel.com");
        admin.setPhone("+1-555-0001");
        
        User manager = new User();
        manager.setUsername("manager");
        manager.setPassword("manager123");
        manager.setRole("Manager");
        manager.setFullName("Hotel Manager");
        manager.setEmail("manager@hotel.com");
        manager.setPhone("+1-555-0002");
        
        User receptionist = new User();
        receptionist.setUsername("reception");
        receptionist.setPassword("reception123");
        receptionist.setRole("Receptionist");
        receptionist.setFullName("Front Desk Receptionist");
        receptionist.setEmail("reception@hotel.com");
        receptionist.setPhone("+1-555-0003");
        
        userRepository.save(admin);
        userRepository.save(manager);
        userRepository.save(receptionist);
        
        System.out.println("✅ Initialized 3 default users (admin, manager, reception)");
    }
}
