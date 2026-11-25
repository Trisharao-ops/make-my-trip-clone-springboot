package com.makemytrip.makemytrip.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.PriceHistory;
import com.makemytrip.makemytrip.models.PricingRule;
import com.makemytrip.makemytrip.repositories.PriceHistoryRepository;
import com.makemytrip.makemytrip.repositories.PricingRuleRepository;

@Service
public class PricingService {

    @Autowired
    private PricingRuleRepository ruleRepository;

    @Autowired
    private PriceHistoryRepository historyRepository;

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
            System.err.println("Could not parse date string: " + dateStr);
            return null;
        }
    }

    public double calculateHotelPrice(Hotel hotel, LocalDate checkInDate) {
        double basePrice = hotel.getPricePerNight();

        double multiplier = getMultiplierForTarget("HOTEL", hotel.getId(), checkInDate);

        if (hotel.getAvailableRooms() < 5) {
            multiplier *= 1.15;
        }

        double finalPrice = Math.round(basePrice * multiplier * 100.0) / 100.0;
        String reasoning;
        if (multiplier > 1.0) {
            if (hotel.getAvailableRooms() < 5) {
                reasoning = "High Demand & Seasonal Surge Applied";
            } else {
                reasoning = "Dynamic Surge Applied";
            }
        } else {
            reasoning = "Standard Base Rate";
        }
        historyRepository.save(new PriceHistory(
                "HOTEL",
                hotel.getId(),
                finalPrice,
                reasoning,
                LocalDateTime.now()
        ));

        return finalPrice;
    }

    public double calculateFlightPrice(Flight flight, LocalDate departureDate) {
        double baseFare = flight.getPrice();
        double multiplier = getMultiplierForTarget("FLIGHT", flight.getId(), departureDate);
        if (flight.getAvailableSeats() > 0 && flight.getAvailableSeats() <= 5) {
            multiplier += 0.20;
        }

        double finalPrice = Math.round(baseFare * multiplier * 100.0) / 100.0;

        historyRepository.save(new PriceHistory(
                "FLIGHT",
                flight.getId(),
                finalPrice,
                multiplier > 1.0 ? "Seat Shortage / Dynamic Surge" : "Standard Base Fare",
                LocalDateTime.now()
        ));

        return finalPrice;
    }

    private double getMultiplierForTarget(String targetType, String targetId, LocalDate targetDate) {
        double totalMultiplier = 1.0;
        LocalDate dateToEvaluate = (targetDate != null) ? targetDate : LocalDate.now();

        List<PricingRule> activeRules = ruleRepository.findByActiveTrue();

        System.out.println("=== PRICING RULE EVALUATION ===");
        System.out.println("Evaluating Target Date: " + dateToEvaluate);

        for (PricingRule rule : activeRules) {
            System.out.println("Rule Name: " + rule.getName());
            System.out.println("Rule Start: " + rule.getStartDate() + " | Rule End: " + rule.getEndDate());

            LocalDate ruleStart = parseToLocalDate(rule.getStartDate());
            LocalDate ruleEnd = parseToLocalDate(rule.getEndDate());

            if (ruleStart == null || ruleEnd == null) {
                System.out.println("--> SKIPPED (Null or Invalid Dates)");
                continue;
            }

            boolean isWithinDateRange = !dateToEvaluate.isBefore(ruleStart) && !dateToEvaluate.isAfter(ruleEnd);
            System.out.println("--> Is Within Range? " + isWithinDateRange);

            if (isWithinDateRange) {
                String ruleType = rule.getTargetType() != null ? rule.getTargetType() : "";
                String ruleId = rule.getTargetId() != null ? rule.getTargetId() : "";

                boolean matchesType = "ALL".equalsIgnoreCase(ruleType) || targetType.equalsIgnoreCase(ruleType);
                boolean matchesId = "ALL".equalsIgnoreCase(ruleId) || targetId.equalsIgnoreCase(ruleId);

                if (matchesType && matchesId) {
                    totalMultiplier *= rule.getPriceMultiplier();
                    System.out.println("--> MULTIPLIER APPLIED: " + rule.getPriceMultiplier());
                }
            }
        }

        System.out.println("FINAL MULTIPLIER: " + totalMultiplier);
        System.out.println("=================================");

        return totalMultiplier;
    }
}
