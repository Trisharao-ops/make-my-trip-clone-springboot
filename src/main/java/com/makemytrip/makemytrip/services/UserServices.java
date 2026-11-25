package com.makemytrip.makemytrip.services;

import java.time.LocalDate;

import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.repositories.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.makemytrip.makemytrip.models.Users.Booking;

@Service
public class UserServices {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    public Users login(String email, String password) {
        Users user = userRepository.findByEmail(email);

        System.out.println("User found: " + (user != null));

        if (user != null) {
            System.out.println("Stored password: " + user.getPassword());
            System.out.println("Matches: "
                    + passwordEncoder.matches(password, user.getPassword()));
        }

        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        return null;
    }

    public Users signup(Users user) {
        if (userRepository.findByEmail(user.getEmail()) != null) {
            throw new RuntimeException("Email is already registered");
        }
        user.setPassword(passwordEncoder.encode((user.getPassword())));
        if (user.getRole() == null) {
            user.setRole("USER");
        }
        return userRepository.save(user);

    }

    public Users getUserByEmail(String email) {
        System.out.println("getUserByEmail called");
        Users user = userRepository.findByEmail(email);

        if (user != null) {

            for (Booking booking : user.getBookings()) {

                if (booking.getexpectedRefundDate() != null
                        && !booking.getexpectedRefundDate().isEmpty()
                        && !"Not Eligible".equals(booking.getrefundStatus())) {

                    LocalDate refundDate
                            = LocalDate.parse(booking.getexpectedRefundDate());

                    LocalDate today = LocalDate.now();
                    System.out.println("Current Status = " + booking.getrefundStatus());
                    System.out.println("Today = " + today);
                    System.out.println("Refund Date = " + refundDate);
                    System.out.println("Refund Date - 2 = " + refundDate.minusDays(2));

                    if (today.isBefore(refundDate.minusDays(2))) {
                        System.out.println("Setting Pending");
                        booking.setrefundStatus("Pending");
                    } else if (today.isBefore(refundDate)) {
                        System.out.println("Setting Processed");
                        booking.setrefundStatus("Processed");
                    } else {
                        System.out.println("Setting Completed");
                        booking.setrefundStatus("Completed");
                    }
                }
            }

            userRepository.save(user);
        }

        return user;
    }

    public Users editprofile(String id, Users updatedUser) {
        Users user = userRepository.findById(id).orElse(null);
        if (user != null) {
            user.setFirstName(updatedUser.getFirstName());
            user.setLastName(updatedUser.getLastName());
            user.setPhoneNumber(updatedUser.getPhoneNumber());
            return userRepository.save(user);
        }
        return null;
    }

}
