package com.hotel.management.controller;

import com.hotel.management.model.MonthlyReport;
import com.hotel.management.service.AIReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.Locale;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private AIReportService aiReportService;

    /**
     * Generate Monthly Report
     * GET /api/reports/monthly?month=January&year=2024
     */
    @GetMapping("/monthly")
    public ResponseEntity<MonthlyReport> generateMonthlyReport(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) String year) {
        
        // Default to current month if not provided
        YearMonth currentMonth = YearMonth.now();
        
        if (month == null || month.isEmpty()) {
            month = currentMonth.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        }
        
        if (year == null || year.isEmpty()) {
            year = String.valueOf(currentMonth.getYear());
        }

        MonthlyReport report = aiReportService.generateMonthlyReport(month, year);
        return ResponseEntity.ok(report);
    }

    /**
     * Generate report for previous month
     */
    @GetMapping("/monthly/previous")
    public ResponseEntity<MonthlyReport> generatePreviousMonthReport() {
        YearMonth previousMonth = YearMonth.now().minusMonths(1);
        
        String month = previousMonth.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        String year = String.valueOf(previousMonth.getYear());

        MonthlyReport report = aiReportService.generateMonthlyReport(month, year);
        return ResponseEntity.ok(report);
    }

    /**
     * Generate report for current month
     */
    @GetMapping("/monthly/current")
    public ResponseEntity<MonthlyReport> generateCurrentMonthReport() {
        YearMonth currentMonth = YearMonth.now();
        
        String month = currentMonth.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        String year = String.valueOf(currentMonth.getYear());

        MonthlyReport report = aiReportService.generateMonthlyReport(month, year);
        return ResponseEntity.ok(report);
    }
}
