package com.makemytrip.makemytrip.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Optional;

import com.makemytrip.makemytrip.models.PriceFreeze;
import com.makemytrip.makemytrip.models.PriceHistory;
import com.makemytrip.makemytrip.models.PricingRule;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.PriceFreezeRepository;
import com.makemytrip.makemytrip.repositories.PriceHistoryRepository;
import com.makemytrip.makemytrip.repositories.PricingRuleRepository;
import com.makemytrip.makemytrip.services.PricingService;

@RestController
@RequestMapping("/api/pricing")
@CrossOrigin(origins = "*")
public class PricingController {

    @Autowired
    private PricingService pricingService;

    @Autowired
    private PricingRuleRepository ruleRepository;

    @Autowired
    private PriceFreezeRepository freezeRepository;

    @Autowired
    private PriceHistoryRepository historyRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private FlightRepository flightRepository;

    @PostMapping("/rules")
    public ResponseEntity<PricingRule> createRule(@RequestBody PricingRule rule) {
        return ResponseEntity.ok(ruleRepository.save(rule));
    }

    @GetMapping("/rules")
    public ResponseEntity<List<PricingRule>> getAllRules() {
        return ResponseEntity.ok(ruleRepository.findAll());
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<Void> deleteRule(@PathVariable String id) {
        ruleRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<Double> getHotelDynamicPrice(
            @PathVariable String hotelId,
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();

        System.out.println("=== PRICING ENGINE DEBUG ===");
        System.out.println("Hotel ID: " + hotelId);
        System.out.println("Query Date: " + targetDate);

        return hotelRepository.findById(hotelId).map(hotel -> {
            double dynamicPrice = pricingService.calculateHotelPrice(hotel, targetDate);
            System.out.println("Calculated Dynamic Price: " + dynamicPrice);
            System.out.println("============================");
            return ResponseEntity.ok(dynamicPrice);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/flight/{flightId}")
    public ResponseEntity<Double> getFlightDynamicPrice(
            @PathVariable String flightId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return flightRepository.findById(flightId).map(flight -> {
            double dynamicPrice = pricingService.calculateFlightPrice(flight, date);
            return ResponseEntity.ok(dynamicPrice);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/history/{targetType}/{targetId}")
    public ResponseEntity<List<PriceHistory>> getPriceHistory(
            @PathVariable String targetType,
            @PathVariable String targetId
    ) {
        List<PriceHistory> history = historyRepository
                .findByTargetTypeAndTargetIdOrderByTimestampAsc(targetType.toUpperCase(), targetId);
        return ResponseEntity.ok(history);
    }

    @PostMapping("/freeze")
    public ResponseEntity<?> freezePrice(
            @RequestParam String userId,
            @RequestParam String targetType,
            @RequestParam String targetId,
            @RequestParam double currentPrice,
            @RequestParam(defaultValue = "24") int durationHours
    ) {
        Optional<PriceFreeze> existing = freezeRepository
                .findByUserIdAndTargetTypeAndTargetIdAndUsedFalse(userId, targetType.toUpperCase(), targetId);

        if (existing.isPresent() && existing.get().isValid()) {
            return ResponseEntity.ok(existing.get()); // Return existing active freeze
        }

        PriceFreeze freeze = new PriceFreeze(userId, targetType.toUpperCase(), targetId, currentPrice, durationHours);
        return ResponseEntity.ok(freezeRepository.save(freeze));
    }

    // Get active price freeze for a user & item
    @GetMapping("/freeze/check")
    public ResponseEntity<?> checkFreeze(
            @RequestParam String userId,
            @RequestParam String targetType,
            @RequestParam String targetId
    ) {
        Optional<PriceFreeze> freeze = freezeRepository
                .findByUserIdAndTargetTypeAndTargetIdAndUsedFalse(userId, targetType.toUpperCase(), targetId);

        if (freeze.isPresent() && freeze.get().isValid()) {
            return ResponseEntity.ok(freeze.get());
        }
        return ResponseEntity.ok(null);
    }

    @PostMapping("/pricing-rules/add")
    public ResponseEntity<PricingRule> addPricingRule(@RequestBody PricingRule rule) {
        rule.setActive(true);
        PricingRule savedRule = ruleRepository.save(rule);
        return ResponseEntity.ok(savedRule);
    }

    // Helper method to parse ISO dates and short date strings safely
    private LocalDate parseToLocalDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty()) {
            return null;
        }
        try {
            if (dateStr.contains("T")) {
                dateStr = dateStr.split("T")[0];
            }
            return LocalDate.parse(dateStr);
        } catch (DateTimeParseException e) {
            System.err.println("Could not parse date: " + dateStr);
            return null;
        }
    }
}
