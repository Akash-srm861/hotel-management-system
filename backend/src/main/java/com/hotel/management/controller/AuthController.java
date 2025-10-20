package com.hotel.management.controller;

import com.hotel.management.model.LoginRequest;
import com.hotel.management.model.LoginResponse;
import com.hotel.management.model.User;
import com.hotel.management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest loginRequest) {
        String username = loginRequest.getUsername();
        String password = loginRequest.getPassword();
        
        Optional<User> userOpt = userService.authenticateUser(username, password);
        
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            
            // Check if user is active
            if (!user.getIsActive()) {
                LoginResponse response = new LoginResponse(
                    false,
                    null,
                    "Account is inactive",
                    null
                );
                return ResponseEntity.status(401).body(response);
            }
            
            LoginResponse response = new LoginResponse(
                true,
                user.getRole(),
                "Login successful",
                username
            );
            return ResponseEntity.ok(response);
        } else {
            LoginResponse response = new LoginResponse(
                false,
                null,
                "Invalid credentials",
                null
            );
            return ResponseEntity.status(401).body(response);
        }
    }
    
    @GetMapping("/validate")
    public ResponseEntity<Map<String, Boolean>> validateSession() {
        // Simple validation endpoint
        Map<String, Boolean> response = new HashMap<>();
        response.put("valid", true);
        return ResponseEntity.ok(response);
    }
}
