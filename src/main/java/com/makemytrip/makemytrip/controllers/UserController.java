package com.makemytrip.makemytrip.controllers;

import java.util.ArrayList;
import java.util.Date;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.makemytrip.makemytrip.repositories.UserRepository;
import com.makemytrip.makemytrip.models.UserPreferences;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.services.UserServices;

@RestController
@RequestMapping("/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserServices userServices;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public Users login(@RequestParam String email, @RequestParam String password) {
        return userServices.login(email, password);
    }

    @PostMapping("/signup")
    public ResponseEntity<Users> signup(@RequestBody Users user) {
        return ResponseEntity.ok(userServices.signup(user));
    }

    @GetMapping("/email")
    public ResponseEntity<Users> getuserbyemail(@RequestParam String email) {
        Users user = userServices.getUserByEmail(email);
        if (user != null) {
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/edit")
    public Users editprofile(@RequestParam String id, @RequestBody Users updatedUser) {
        return userServices.editprofile(id, updatedUser);
    }

    @PutMapping("/{id}/preferences")
    public ResponseEntity<Users> updatePreferences(
            @PathVariable String id,
            @RequestBody UserPreferences preferences) {

        Optional<Users> userOptional = userRepository.findById(id);
        if (userOptional.isPresent()) {
            Users user = userOptional.get();
            user.setPreferences(preferences);
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/book")
    public ResponseEntity<Users> addBookingToUser(
            @PathVariable String id,
            @RequestBody Users.Booking newBooking) {

        Optional<Users> userOptional = userRepository.findById(id);
        if (userOptional.isPresent()) {
            Users user = userOptional.get();

            if (user.getBookings() == null) {
                user.setBookings(new ArrayList<>());
            }

            if (newBooking.getDate() == null || newBooking.getDate().isEmpty()) {
                newBooking.setDate(java.time.LocalDate.now().toString());
            }

            user.getBookings().add(newBooking);
            Users updatedUser = userRepository.save(user);

            System.out.println("--> Successfully added booking for user " + user.getEmail()
                    + " | Total bookings now: " + user.getBookings().size());

            return ResponseEntity.ok(updatedUser);
        }
        return ResponseEntity.notFound().build();
    }
}
