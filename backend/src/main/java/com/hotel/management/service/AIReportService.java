package com.hotel.management.service;

import com.hotel.management.model.*;
import com.hotel.management.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AIReportService {

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.url}")
    private String groqApiUrl;

    @Value("${groq.model}")
    private String groqModel;

    @Autowired
    private GuestRepository guestRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    private final WebClient webClient;

    public AIReportService() {
        this.webClient = WebClient.builder().build();
    }

    /**
     * Generate Monthly Executive Report using Groq AI
     */
    public MonthlyReport generateMonthlyReport(String month, String year) {
        // Calculate metrics
        Map<String, Object> metrics = calculateMonthlyMetrics(month, year);

        // Build prompt for Groq AI
        String prompt = buildMonthlyReportPrompt(metrics, month, year);

        // Call Groq API
        String aiResponse = callGroqAPI(prompt);

        // Parse AI response and create report
        MonthlyReport report = new MonthlyReport(month, year);
        report.setTotalRevenue((Double) metrics.get("totalRevenue"));
        report.setTotalBookings((Integer) metrics.get("totalBookings"));
        report.setOccupancyRate((Double) metrics.get("occupancyRate"));
        report.setAverageDailyRate((Double) metrics.get("averageDailyRate"));

        // Parse AI response into structured sections
        parseAIResponse(aiResponse, report);

        return report;
    }

    /**
     * Calculate monthly metrics from database
     */
    private Map<String, Object> calculateMonthlyMetrics(String month, String year) {
        Map<String, Object> metrics = new HashMap<>();

        // Get all data
        List<Guest> allGuests = guestRepository.findAll();
        List<Room> allRooms = roomRepository.findAll();
        List<Reservation> allReservations = reservationRepository.findAll();

        // Parse month/year
        int monthNum = parseMonth(month);
        int yearNum = Integer.parseInt(year);

        // Filter reservations for the specific month
        List<Reservation> monthReservations = allReservations.stream()
                .filter(r -> isInMonth(r.getCheckIn(), monthNum, yearNum))
                .collect(Collectors.toList());

        // Calculate revenue
        double totalRevenue = monthReservations.stream()
                .mapToDouble(r -> calculateReservationRevenue(r))
                .sum();

        // Calculate occupancy
        int totalRooms = allRooms.size();
        int daysInMonth = YearMonth.of(yearNum, monthNum).lengthOfMonth();
        int totalRoomNights = totalRooms * daysInMonth;
        
        int occupiedRoomNights = monthReservations.stream()
                .mapToInt(r -> calculateNights(r))
                .sum();

        double occupancyRate = totalRoomNights > 0 ? 
            (occupiedRoomNights * 100.0) / totalRoomNights : 0.0;

        // Average Daily Rate (ADR)
        double averageDailyRate = occupiedRoomNights > 0 ? 
            totalRevenue / occupiedRoomNights : 0.0;

        // Revenue Per Available Room (RevPAR)
        double revPAR = totalRoomNights > 0 ? 
            totalRevenue / totalRoomNights : 0.0;

        // Guest statistics
        int totalGuests = allGuests.size();
        int newGuestsThisMonth = (int) allGuests.stream()
                .filter(g -> g.getCheckIn() != null && isInMonth(g.getCheckIn().toLocalDate(), monthNum, yearNum))
                .count();

        // Room type analysis
        Map<String, Long> roomTypeDistribution = allRooms.stream()
                .collect(Collectors.groupingBy(Room::getType, Collectors.counting()));

        Map<String, Double> revenueByRoomType = monthReservations.stream()
                .collect(Collectors.groupingBy(
                    r -> getRoomTypeFromNumber(r.getRoomNumber(), allRooms),
                    Collectors.summingDouble(r -> calculateReservationRevenue(r))
                ));

        // Populate metrics
        metrics.put("totalRevenue", totalRevenue);
        metrics.put("totalBookings", monthReservations.size());
        metrics.put("occupancyRate", Math.round(occupancyRate * 100.0) / 100.0);
        metrics.put("averageDailyRate", Math.round(averageDailyRate * 100.0) / 100.0);
        metrics.put("revPAR", Math.round(revPAR * 100.0) / 100.0);
        metrics.put("totalRooms", totalRooms);
        metrics.put("totalGuests", totalGuests);
        metrics.put("newGuests", newGuestsThisMonth);
        metrics.put("roomTypeDistribution", roomTypeDistribution);
        metrics.put("revenueByRoomType", revenueByRoomType);
        metrics.put("occupiedRoomNights", occupiedRoomNights);
        metrics.put("daysInMonth", daysInMonth);

        return metrics;
    }

    /**
     * Build detailed prompt for Groq AI
     */
    private String buildMonthlyReportPrompt(Map<String, Object> metrics, String month, String year) {
        StringBuilder prompt = new StringBuilder();
        
        prompt.append("You are an expert hotel business analyst. Generate a professional Monthly Executive Report for a hotel management system.\n\n");
        prompt.append("**Report Period:** ").append(month).append(" ").append(year).append("\n\n");
        prompt.append("**Key Performance Metrics:**\n");
        prompt.append("- Total Revenue: ₹").append(String.format("%.2f", metrics.get("totalRevenue"))).append("\n");
        prompt.append("- Total Bookings: ").append(metrics.get("totalBookings")).append("\n");
        prompt.append("- Occupancy Rate: ").append(metrics.get("occupancyRate")).append("%\n");
        prompt.append("- Average Daily Rate (ADR): ₹").append(String.format("%.2f", metrics.get("averageDailyRate"))).append("\n");
        prompt.append("- Revenue Per Available Room (RevPAR): ₹").append(String.format("%.2f", metrics.get("revPAR"))).append("\n");
        prompt.append("- Total Rooms: ").append(metrics.get("totalRooms")).append("\n");
        prompt.append("- Total Guests: ").append(metrics.get("totalGuests")).append("\n");
        prompt.append("- New Guests This Month: ").append(metrics.get("newGuests")).append("\n");
        prompt.append("- Occupied Room Nights: ").append(metrics.get("occupiedRoomNights")).append("\n");
        prompt.append("- Days in Month: ").append(metrics.get("daysInMonth")).append("\n\n");
        
        prompt.append("**Revenue by Room Type:**\n");
        @SuppressWarnings("unchecked")
        Map<String, Double> revenueByType = (Map<String, Double>) metrics.get("revenueByRoomType");
        if (revenueByType != null && !revenueByType.isEmpty()) {
            revenueByType.forEach((type, revenue) -> 
                prompt.append("- ").append(type).append(": ₹").append(String.format("%.2f", revenue)).append("\n")
            );
        }
        
        prompt.append("\n**Please provide:**\n");
        prompt.append("1. EXECUTIVE_SUMMARY: A concise 2-3 paragraph overview of the month's performance (max 150 words)\n");
        prompt.append("2. KEY_INSIGHTS: 5-7 bullet points of critical insights and trends (each 15-20 words)\n");
        prompt.append("3. RECOMMENDATIONS: 5-7 actionable strategic recommendations for next month (each 15-25 words)\n\n");
        
        prompt.append("Format your response EXACTLY as follows:\n");
        prompt.append("EXECUTIVE_SUMMARY:\n[Your summary here]\n\n");
        prompt.append("KEY_INSIGHTS:\n- [Insight 1]\n- [Insight 2]\n...\n\n");
        prompt.append("RECOMMENDATIONS:\n- [Recommendation 1]\n- [Recommendation 2]\n...\n\n");
        prompt.append("Focus on: revenue optimization, occupancy improvement, pricing strategy, guest satisfaction, and operational efficiency. Use Indian Rupees (₹) for all monetary values.");

        return prompt.toString();
    }

    /**
     * Call Groq API
     */
    private String callGroqAPI(String prompt) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", groqModel);
            
            Map<String, String> message = new HashMap<>();
            message.put("role", "user");
            message.put("content", prompt);
            requestBody.put("messages", List.of(message));
            
            requestBody.put("temperature", 0.7);
            requestBody.put("max_tokens", 1500);

            @SuppressWarnings("unchecked")
            Mono<Map<String, Object>> response = (Mono<Map<String, Object>>) (Mono<?>) webClient.post()
                    .uri(groqApiUrl)
                    .header("Authorization", "Bearer " + groqApiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class);

            Map<String, Object> result = response.block();
            
            if (result != null && result.containsKey("choices")) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> choices = (List<Map<String, Object>>) result.get("choices");
                if (!choices.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> message1 = (Map<String, Object>) choices.get(0).get("message");
                    return (String) message1.get("content");
                }
            }

            return "Error: Unable to generate AI report";
        } catch (Exception e) {
            e.printStackTrace();
            return "Error: " + e.getMessage();
        }
    }

    /**
     * Parse AI response into structured report sections
     */
    private void parseAIResponse(String aiResponse, MonthlyReport report) {
        try {
            String[] sections = aiResponse.split("\n\n");
            
            StringBuilder summary = new StringBuilder();
            StringBuilder insights = new StringBuilder();
            StringBuilder recommendations = new StringBuilder();
            
            String currentSection = "";
            
            for (String section : sections) {
                String trimmed = section.trim();
                
                if (trimmed.startsWith("EXECUTIVE_SUMMARY:")) {
                    currentSection = "SUMMARY";
                    summary.append(trimmed.replace("EXECUTIVE_SUMMARY:", "").trim());
                } else if (trimmed.startsWith("KEY_INSIGHTS:")) {
                    currentSection = "INSIGHTS";
                    insights.append(trimmed.replace("KEY_INSIGHTS:", "").trim());
                } else if (trimmed.startsWith("RECOMMENDATIONS:")) {
                    currentSection = "RECOMMENDATIONS";
                    recommendations.append(trimmed.replace("RECOMMENDATIONS:", "").trim());
                } else {
                    // Append to current section
                    switch (currentSection) {
                        case "SUMMARY":
                            summary.append("\n").append(trimmed);
                            break;
                        case "INSIGHTS":
                            insights.append("\n").append(trimmed);
                            break;
                        case "RECOMMENDATIONS":
                            recommendations.append("\n").append(trimmed);
                            break;
                    }
                }
            }
            
            report.setAiSummary(summary.toString().trim());
            report.setKeyInsights(insights.toString().trim());
            report.setRecommendations(recommendations.toString().trim());
            
        } catch (Exception e) {
            // Fallback if parsing fails
            report.setAiSummary(aiResponse);
            report.setKeyInsights("Analysis in progress");
            report.setRecommendations("Review metrics for detailed insights");
        }
    }

    // Helper methods
    private int parseMonth(String month) {
        return YearMonth.parse(month + " 2024", DateTimeFormatter.ofPattern("MMMM yyyy")).getMonthValue();
    }

    private boolean isInMonth(LocalDate date, int month, int year) {
        return date != null && date.getMonthValue() == month && date.getYear() == year;
    }

    private double calculateReservationRevenue(Reservation reservation) {
        // Simple calculation - can be enhanced
        int nights = calculateNights(reservation);
        // Assuming average room rate if not stored
        return nights * 2000.0; // Default rate
    }

    private int calculateNights(Reservation reservation) {
        if (reservation.getCheckIn() != null && reservation.getCheckOut() != null) {
            return (int) java.time.temporal.ChronoUnit.DAYS.between(
                reservation.getCheckIn(), 
                reservation.getCheckOut()
            );
        }
        return 1; // Default
    }

    private String getRoomTypeFromNumber(String roomNumber, List<Room> rooms) {
        return rooms.stream()
                .filter(r -> r.getRoomNumber().equals(roomNumber))
                .findFirst()
                .map(Room::getType)
                .orElse("Unknown");
    }
}
