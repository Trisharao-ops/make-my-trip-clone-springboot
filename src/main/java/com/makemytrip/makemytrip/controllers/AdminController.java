package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.Seat;
import com.makemytrip.makemytrip.models.RoomType;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.Notification;
import com.makemytrip.makemytrip.models.PushSubscription;
import com.makemytrip.makemytrip.repositories.UserRepository;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.NotificationRepository;
import com.makemytrip.makemytrip.repositories.PushSubscriptionRepository;
import com.makemytrip.makemytrip.services.PushNotificationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PushSubscriptionRepository pushSubscriptionRepository;

    @Autowired
    private PushNotificationService pushNotificationService;

    private List<Seat> generateDefaultSeats() {
        List<Seat> seats = new ArrayList<>();
        String[] columns = {"A", "B", "C", "D", "E", "F"};

        for (int row = 1; row <= 10; row++) {
            for (String col : columns) {
                String seatNum = row + col;
                String category = "STANDARD";
                double extraPrice = 0.0;

                if (row == 1) {
                    category = "PREMIUM";
                    extraPrice = 15.0;
                } else if (row == 5) {
                    category = "EXIT_ROW";
                    extraPrice = 10.0;
                }

                seats.add(new Seat(seatNum, category, extraPrice, false));
            }
        }
        return seats;
    }

    private List<RoomType> generateDefaultRoomTypes() {
        List<RoomType> roomTypes = new ArrayList<>();

        roomTypes.add(new RoomType(
                "rt-1",
                "Standard Queen",
                100.0,
                "Cozy room with 1 Queen Bed, free Wi-Fi, and city views.",
                List.of("https://images.unsplash.com/photo-1611892440504-42a792e24d32"),
                5
        ));

        roomTypes.add(new RoomType(
                "rt-2",
                "Deluxe Ocean Suite",
                180.0,
                "Spacious suite with 1 King Bed, private balcony, and ocean view.",
                List.of("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b"),
                2
        ));

        return roomTypes;
    }

    @GetMapping("/users")
    public ResponseEntity<List<Users>> getallusers() {
        List<Users> users = userRepository.findAll();
        return ResponseEntity.ok(users);
    }

    @PostMapping("/flight")
    public Flight addflight(@RequestBody Flight flight) {

        if (flight.getStatus() == null || flight.getStatus().isEmpty()) {
            flight.setStatus("On Time");
        }

        if (flight.getDelayReason() == null) {
            flight.setDelayReason("");
        }

        if (flight.getRevisedDepartureTime() == null || flight.getRevisedDepartureTime().isEmpty()) {
            flight.setRevisedDepartureTime(flight.getDepartureTime());
        }

        if (flight.getEstimatedArrivalTime() == null || flight.getEstimatedArrivalTime().isEmpty()) {
            flight.setEstimatedArrivalTime(flight.getArrivalTime());
        }

        if (flight.getSeats() == null || flight.getSeats().isEmpty()) {
            flight.setSeats(generateDefaultSeats());
        }

        return flightRepository.save(flight);
    }

    @GetMapping("/flights")
    public List<Flight> getAllFlights() {
        List<Flight> flights = flightRepository.findAll();

        for (Flight flight : flights) {
            if (flight.getSeats() == null || flight.getSeats().isEmpty()) {
                flight.setSeats(generateDefaultSeats());
                flightRepository.save(flight);
            }
        }

        return flights;
    }

    @PostMapping("/hotel")
    public Hotel addhotel(@RequestBody Hotel hotel) {
        if (hotel.getRoomTypes() == null || hotel.getRoomTypes().isEmpty()) {
            hotel.setRoomTypes(generateDefaultRoomTypes());
        }
        return hotelRepository.save(hotel);
    }

    @GetMapping({"/hotels", "/hotel"})
    public ResponseEntity<List<Hotel>> getAllHotels() {
        try {
            List<Hotel> hotels = hotelRepository.findAll();

            if (hotels == null) {
                return ResponseEntity.ok(new ArrayList<>());
            }

            for (Hotel hotel : hotels) {
                if (hotel != null) {
                    if (hotel.getRoomTypes() == null) {
                        hotel.setRoomTypes(new ArrayList<>());
                    }
                    if (hotel.getRoomTypes().isEmpty()) {
                        hotel.setRoomTypes(generateDefaultRoomTypes());
                    }
                }
            }
            return ResponseEntity.ok(hotels);
        } catch (Exception e) {
            System.err.println("Error fetching hotels from MongoDB: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }

    @PutMapping("/hotel/{id}")
    public ResponseEntity<Hotel> updateHotel(
            @PathVariable String id,
            @RequestBody Hotel updatedHotel
    ) {
        return hotelRepository.findById(id).map(existingHotel -> {
            existingHotel.sethotelName(updatedHotel.getHotelName() != null ? updatedHotel.getHotelName() : updatedHotel.gethotelName());
            existingHotel.setLocation(updatedHotel.getLocation());
            existingHotel.setPricePerNight(updatedHotel.getPricePerNight());
            existingHotel.setAvailableRooms(updatedHotel.getAvailableRooms());
            existingHotel.setamenities(updatedHotel.getamenities() != null ? updatedHotel.getamenities() : updatedHotel.getamenities());

            Hotel saved = hotelRepository.save(existingHotel);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/flight/{id}")
    public ResponseEntity<Flight> editflight(
            @PathVariable String id,
            @RequestBody Flight updatedFlight) {

        Optional<Flight> flightOptional = flightRepository.findById(id);

        if (flightOptional.isPresent()) {

            Flight flight = flightOptional.get();
            String oldStatus = flight.getStatus();
            String message = null;

            if (oldStatus != null && !oldStatus.equals(updatedFlight.getStatus())) {

                message = "Flight " + flight.getFlightName()
                        + " status changed to "
                        + updatedFlight.getStatus();

                if ("Delayed".equalsIgnoreCase(updatedFlight.getStatus())) {

                    message += ". Reason: "
                            + updatedFlight.getDelayReason()
                            + ". Revised Departure: "
                            + updatedFlight.getRevisedDepartureTime()
                            + ". Estimated Arrival: "
                            + updatedFlight.getEstimatedArrivalTime();
                }
            }

            flight.setFlightName(updatedFlight.getFlightName());
            flight.setFrom(updatedFlight.getFrom());
            flight.setTo(updatedFlight.getTo());
            flight.setDepartureTime(updatedFlight.getDepartureTime());
            flight.setArrivalTime(updatedFlight.getArrivalTime());
            flight.setPrice(updatedFlight.getPrice());
            flight.setAvailableSeats(updatedFlight.getAvailableSeats());
            flight.setStatus(updatedFlight.getStatus());
            flight.setDelayReason(updatedFlight.getDelayReason());
            flight.setRevisedDepartureTime(updatedFlight.getRevisedDepartureTime());
            flight.setEstimatedArrivalTime(updatedFlight.getEstimatedArrivalTime());

            if (updatedFlight.getSeats() != null && !updatedFlight.getSeats().isEmpty()) {
                flight.setSeats(updatedFlight.getSeats());
            }

            if (message != null) {
                List<Users> users = userRepository.findAll();

                for (Users user : users) {
                    if (user.getBookings() == null) {
                        continue;
                    }

                    for (Users.Booking booking : user.getBookings()) {
                        if (flight.getId().equals(booking.getFlightId())) {
                            Notification notification = new Notification();
                            notification.setUserId(user.getId());
                            notification.setFlightId(flight.getId());
                            notification.setMessage(message);
                            notification.setRead(false);
                            notificationRepository.save(notification);

                            List<PushSubscription> subscriptions = pushSubscriptionRepository.findByUserId(user.getId());
                            for (PushSubscription sub : subscriptions) {
                                pushNotificationService.sendNotification(
                                        sub,
                                        "✈️ Flight Status Update",
                                        message
                                );
                            }
                            break;
                        }
                    }
                }
            }

            flightRepository.save(flight);
            return ResponseEntity.ok(flight);
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/test")
    public String test() {
        List<Flight> flights = flightRepository.findAll();
        if (flights.isEmpty()) {
            return "No flights stored.";
        }
        Flight f = flights.get(0);

        return "Status = " + f.getStatus()
                + " Delay = " + f.getDelayReason()
                + " ETA = " + f.getEstimatedArrivalTime();
    }
}
