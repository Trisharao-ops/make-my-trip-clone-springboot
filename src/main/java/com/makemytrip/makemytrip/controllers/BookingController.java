package com.makemytrip.makemytrip.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.PricingRule;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.repositories.PricingRuleRepository;
import com.makemytrip.makemytrip.services.BookingService;

@RestController
@RequestMapping("/booking")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private PricingRuleRepository pricingRuleRepository;

    @PostMapping("/flight")
    public ResponseEntity<?> bookFlight(
            @RequestParam(value = "userId", required = true) String userId,
            @RequestParam(value = "flightId", required = true) String flightId,
            @RequestParam(value = "seats", defaultValue = "1") int seats,
            @RequestParam(value = "price", defaultValue = "0.0") double price,
            @RequestParam(value = "seatNumber", required = false) String seatNumber,
            @RequestParam(value = "travelDate", required = false) String travelDate
    ) {
        try {
            Users.Booking booking = bookingService.bookFlight(userId, flightId, seats, price, seatNumber, travelDate);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/hotel")
    public ResponseEntity<?> bookhotel(
            @RequestParam(value = "userId", required = true) String userId,
            @RequestParam(value = "hotelId", required = true) String hotelId,
            @RequestParam(value = "rooms", defaultValue = "1") int rooms,
            @RequestParam(value = "price", defaultValue = "0.0") double price,
            @RequestParam(value = "roomId", required = false) String roomId
    ) {
        try {
            Users.Booking booking = bookingService.bookhotel(userId, hotelId, rooms, price, roomId);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelBooking(
            @RequestParam String userId,
            @RequestParam String bookingId,
            @RequestParam String reason
    ) {
        try {
            return ResponseEntity.ok(
                    bookingService.cancelBooking(userId, bookingId, reason)
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUser(@PathVariable String userId) {
        try {
            return ResponseEntity.ok(bookingService.getUserById(userId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping("/flight/freeze-price")
    public ResponseEntity<?> freezeFlightPrice(
            @RequestParam String flightId,
            @RequestParam String userId,
            @RequestParam double price
    ) {
        try {
            Flight.PriceFreeze freeze = bookingService.freezeFlightPrice(flightId, userId, price);
            return ResponseEntity.ok(freeze);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/flight/price-history/{flightId}")
    public ResponseEntity<?> getPriceHistory(@PathVariable String flightId) {
        try {
            List<Flight.PriceHistory> history = bookingService.getFlightPriceHistory(flightId);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/flight/pricing-rules")
    public ResponseEntity<?> getFlightPricingRules() {
        try {
            List<PricingRule> rules = pricingRuleRepository.findByActiveTrue();
            return ResponseEntity.ok(rules);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }
}
