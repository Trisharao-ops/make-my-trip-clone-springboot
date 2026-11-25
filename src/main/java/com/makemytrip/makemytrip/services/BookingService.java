package com.makemytrip.makemytrip.services;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.PricingRule;
import com.makemytrip.makemytrip.models.Seat;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.models.Users.Booking;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.PricingRuleRepository;
import com.makemytrip.makemytrip.repositories.UserRepository;

@Service
public class BookingService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private PricingRuleRepository pricingRuleRepository;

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
            System.err.println("Could not parse rule date: " + dateStr);
            return null;
        }
    }

    private double getFlightSurgeMultiplier(String flightId, String travelDateStr) {
        if (travelDateStr == null || travelDateStr.trim().isEmpty()) {
            return 1.0;
        }

        try {
            LocalDate travelDate = parseToLocalDate(travelDateStr);
            if (travelDate == null) {
                return 1.0;
            }

            List<PricingRule> activeRules = pricingRuleRepository.findByActiveTrue();

            for (PricingRule rule : activeRules) {
                String type = rule.getTargetType();
                if ("FLIGHT".equalsIgnoreCase(type) || "ALL".equalsIgnoreCase(type)) {
                    String targetId = rule.getTargetId();
                    if ("ALL".equalsIgnoreCase(targetId) || flightId.equals(targetId)) {
                        LocalDate start = parseToLocalDate(rule.getStartDate());
                        LocalDate end = parseToLocalDate(rule.getEndDate());

                        if (start != null && end != null && !travelDate.isBefore(start) && !travelDate.isAfter(end)) {
                            return rule.getPriceMultiplier();
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error evaluating flight dynamic surge: " + e.getMessage());
        }

        return 1.0;
    }

    public Users.Booking bookFlight(String userId, String flightId, int seats, double price, String seatNumber, String travelDate) {
        Optional<Users> usersOptional = userRepository.findById(userId);
        Optional<Flight> flightOptional = flightRepository.findById(flightId);

        if (usersOptional.isPresent() && flightOptional.isPresent()) {
            Users user = usersOptional.get();
            Flight flight = flightOptional.get();

            int requestedSeats = seats > 0 ? seats : 1;
            Integer currentAvailable = flight.getAvailableSeats();
            if (currentAvailable == null || currentAvailable <= 0) {
                currentAvailable = 60;
            }

            if (currentAvailable >= requestedSeats) {
                flight.setAvailableSeats(currentAvailable - requestedSeats);

                if (flight.getSeatsByDate() == null) {
                    flight.setSeatsByDate(new HashMap<>());
                }

                String bookingDate = (travelDate != null && !travelDate.trim().isEmpty())
                        ? travelDate
                        : LocalDate.now().plusDays(7).toString();

                double surgeMultiplier = getFlightSurgeMultiplier(flightId, bookingDate);

                List<Seat> dateSeats = flight.getSeatsByDate().get(bookingDate);
                if (dateSeats == null) {
                    if (flight.getSeats() != null && !flight.getSeats().isEmpty()) {
                        dateSeats = flight.getSeats().stream().map(seat -> {
                            Seat newSeat = new Seat();
                            newSeat.setSeatNumber(seat.getSeatNumber());
                            newSeat.setCategory(seat.getCategory());

                            String category = (seat.getCategory() != null) ? seat.getCategory().toUpperCase() : "";
                            if ("PREMIUM".equals(category)) {
                                newSeat.setExtraPrice(500.0);
                            } else if ("EXIT_ROW".equals(category) || "EXIT ROW".equals(category)) {
                                newSeat.setExtraPrice(300.0);
                            } else {
                                newSeat.setExtraPrice(0.0);
                            }

                            newSeat.setBooked(false);
                            return newSeat;
                        }).collect(Collectors.toList());
                    } else {
                        dateSeats = new ArrayList<>();
                    }
                }

                double totalSeatHikePrice = 0.0;

                if (seatNumber != null && !seatNumber.trim().isEmpty() && dateSeats != null) {
                    List<String> selectedSeatsList = Arrays.stream(seatNumber.split(","))
                            .map(String::trim)
                            .map(String::toUpperCase)
                            .collect(Collectors.toList());

                    for (Seat seat : dateSeats) {
                        if (seat != null && seat.getSeatNumber() != null
                                && selectedSeatsList.contains(seat.getSeatNumber().trim().toUpperCase())) {
                            seat.setBooked(true);
                            if (seat.getExtraPrice() > 0) {
                                totalSeatHikePrice += seat.getExtraPrice();
                            }
                        }
                    }
                }

                flight.getSeatsByDate().put(bookingDate, dateSeats);
                flightRepository.save(flight);

                if (user.getBookings() == null) {
                    user.setBookings(new ArrayList<>());
                }

                Users.Booking booking = new Users.Booking();
                booking.setBookingId(UUID.randomUUID().toString());
                booking.setFlightId(flightId);
                booking.setType("Flight");
                booking.setQuantity(requestedSeats);
                booking.setTotalPrice(price);
                booking.setSeatNumber(seatNumber != null ? seatNumber : "");
                booking.setDate(bookingDate);
                booking.setBookedAt(LocalDateTime.now().toString());
                booking.setStatus("Confirmed");

                booking.setrefundAmount(0);
                booking.setrefundStatus("Not Applicable");
                booking.setcancellationReason("");
                booking.setexpectedRefundDate("");

                user.getBookings().add(booking);
                userRepository.save(user);

                return booking;
            } else {
                throw new RuntimeException("Not enough seats available");
            }
        }
        throw new RuntimeException("User or flight not found");
    }

    public Users.Booking bookhotel(String userId, String hotelId, int rooms, double price, String roomId) {
        Optional<Users> usersOptional = userRepository.findById(userId);
        Optional<Hotel> hotelOptional = hotelRepository.findById(hotelId);

        if (usersOptional.isPresent() && hotelOptional.isPresent()) {
            Users user = usersOptional.get();
            Hotel hotel = hotelOptional.get();

            if (hotel.getAvailableRooms() >= rooms) {
                hotel.setAvailableRooms(hotel.getAvailableRooms() - rooms);
                hotelRepository.save(hotel);

                if (user.getBookings() == null) {
                    user.setBookings(new ArrayList<>());
                }

                Users.Booking booking = new Users.Booking();
                booking.setType("Hotel");
                booking.setHotelId(hotelId);
                booking.setRoomId(roomId != null ? roomId : "");
                booking.setBookingId(UUID.randomUUID().toString());
                booking.setDate(LocalDateTime.now().toString());
                booking.setBookedAt(LocalDateTime.now().toString());
                booking.setQuantity(rooms);
                booking.setTotalPrice(price);
                booking.setStatus("Confirmed");
                booking.setrefundAmount(0);
                booking.setrefundStatus("Not Applicable");
                booking.setcancellationReason("");
                booking.setexpectedRefundDate("");

                user.getBookings().add(booking);
                userRepository.save(user);

                return booking;
            } else {
                throw new RuntimeException("Not enough rooms available");
            }
        }
        throw new RuntimeException("User or hotel not found");
    }

    public Booking cancelBooking(String userId, String bookingId, String reason) {
        Optional<Users> userOptional = userRepository.findById(userId);

        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        Users user = userOptional.get();

        if (user.getBookings() == null) {
            throw new RuntimeException("No bookings found for user");
        }

        for (Booking booking : user.getBookings()) {
            if (booking.getBookingId() != null && booking.getBookingId().equals(bookingId)) {

                if ("Cancelled".equalsIgnoreCase(booking.getStatus())) {
                    throw new RuntimeException("Booking already cancelled");
                }

                LocalDateTime reservationTime = null;
                try {
                    if (booking.getBookedAt() != null && !booking.getBookedAt().trim().isEmpty()) {
                        String bookedAtStr = booking.getBookedAt().trim();
                        if (bookedAtStr.endsWith("Z")) {
                            bookedAtStr = bookedAtStr.substring(0, bookedAtStr.length() - 1);
                        }
                        reservationTime = LocalDateTime.parse(bookedAtStr);
                    } else if (booking.getDate() != null && booking.getDate().contains("T")) {
                        String dateStr = booking.getDate().trim();
                        if (dateStr.endsWith("Z")) {
                            dateStr = dateStr.substring(0, dateStr.length() - 1);
                        }
                        reservationTime = LocalDateTime.parse(dateStr);
                    }
                } catch (Exception e) {
                    reservationTime = null;
                }

                long hoursSinceReservation = (reservationTime != null)
                        ? Duration.between(reservationTime, LocalDateTime.now()).toHours()
                        : 25;

                if (hoursSinceReservation < 0) {
                    hoursSinceReservation = 0;
                }

                if (hoursSinceReservation <= 24) {
                    double refund = Math.round(booking.getTotalPrice() * 0.50);
                    booking.setrefundAmount(refund);
                    booking.setrefundStatus("Pending");
                    booking.setexpectedRefundDate(LocalDate.now().plusDays(5).toString());
                } else {
                    booking.setrefundAmount(0.0);
                    booking.setrefundStatus("Not Eligible");
                    booking.setexpectedRefundDate("");
                }

                booking.setStatus("Cancelled");
                booking.setcancellationReason(
                        reason != null && !reason.trim().isEmpty() ? reason : "User requested cancellation"
                );

                userRepository.save(user);

                return booking;
            }
        }

        throw new RuntimeException("Booking not found");
    }

    public Users getUserById(String userId) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getBookings() != null) {
            for (Booking booking : user.getBookings()) {
                if ("Pending".equalsIgnoreCase(booking.getrefundStatus())
                        && booking.getexpectedRefundDate() != null
                        && !booking.getexpectedRefundDate().trim().isEmpty()) {

                    try {
                        LocalDate refundDate = LocalDate.parse(booking.getexpectedRefundDate());

                        if (!LocalDate.now().isBefore(refundDate)) {
                            booking.setrefundStatus("Completed");
                        }
                    } catch (Exception e) {
                    }
                }
            }
        }

        userRepository.save(user);
        return user;
    }

    public Flight.PriceFreeze freezeFlightPrice(String flightId, String userId, double priceToFreeze) {
        Optional<Flight> flightOptional = flightRepository.findById(flightId);
        if (flightOptional.isPresent()) {
            Flight flight = flightOptional.get();
            String freezeId = "FREEZE-" + UUID.randomUUID().toString().substring(0, 8);
            String expiresAt = java.time.LocalDateTime.now().plusHours(48).toString();

            Flight.PriceFreeze freeze = new Flight.PriceFreeze(freezeId, userId, priceToFreeze, expiresAt);
            if (flight.getActiveFreezes() == null) {
                flight.setActiveFreezes(new ArrayList<>());
            }
            flight.getActiveFreezes().add(freeze);
            flightRepository.save(flight);
            return freeze;
        }
        throw new RuntimeException("Flight not found");
    }

    public List<Flight.PriceHistory> getFlightPriceHistory(String flightId) {
        Optional<Flight> flightOptional = flightRepository.findById(flightId);
        if (flightOptional.isPresent()) {
            Flight flight = flightOptional.get();
            if (flight.getPriceHistory() == null || flight.getPriceHistory().isEmpty()) {
                double base = flight.getPrice();
                List<Flight.PriceHistory> sample = new ArrayList<>();
                sample.add(new Flight.PriceHistory("7 Days Ago", base * 0.90));
                sample.add(new Flight.PriceHistory("5 Days Ago", base * 0.95));
                sample.add(new Flight.PriceHistory("3 Days Ago", base * 1.05));
                sample.add(new Flight.PriceHistory("Today", base));
                return sample;
            }
            return flight.getPriceHistory();
        }
        throw new RuntimeException("Flight not found");
    }
}
