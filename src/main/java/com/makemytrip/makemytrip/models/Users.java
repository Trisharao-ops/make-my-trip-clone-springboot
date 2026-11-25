package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.ArrayList;

@Document(collection = "users")
public class Users {

    @Id
    private String _id;
    private String firstName;
    private String lastName;
    private String email;
    private String password;
    private String role;
    private String phoneNumber;
    private UserPreferences preferences;
    private List<Booking> bookings = new ArrayList<>();

    public String getFirstName() {
        return firstName;
    }

    public String getId() {
        return _id;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public UserPreferences getPreferences() {
        return preferences;
    }

    public void setPreferences(UserPreferences preferences) {
        this.preferences = preferences;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getPassword() {
        return password;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public List<Booking> getBookings() {
        return bookings;
    }

    public void setBookings(List<Booking> bookings) {
        this.bookings = bookings;
    }

    public static class Booking {

        private String type;
        private String flightId;
        private String hotelId;
        private String roomId;
        private String seatNumber;
        private String bookingId;
        private String date;
        private int quantity;
        private double totalPrice;

        private String status;
        private String cancellationReason;
        private double refundAmount;
        private String refundStatus;
        private String expectedRefundDate;
        private String bookedAt;

        // Getters and Setters
        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getBookingId() {
            return bookingId;
        }

        public void setBookingId(String bookingId) {
            this.bookingId = bookingId;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public double getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(double totalPrice) {
            this.totalPrice = totalPrice;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getcancellationReason() {
            return cancellationReason;
        }

        public void setcancellationReason(String cancellationReason) {
            this.cancellationReason = cancellationReason;
        }

        public double getrefundAmount() {
            return refundAmount;
        }

        public void setrefundAmount(double refundAmount) {
            this.refundAmount = refundAmount;
        }

        public String getrefundStatus() {
            return refundStatus;
        }

        public void setrefundStatus(String refundStatus) {
            this.refundStatus = refundStatus;
        }

        public String getexpectedRefundDate() {
            return expectedRefundDate;
        }

        public void setexpectedRefundDate(String expectedRefundDate) {
            this.expectedRefundDate = expectedRefundDate;
        }

        public String getFlightId() {
            return flightId;
        }

        public void setFlightId(String flightId) {
            this.flightId = flightId;
        }

        public String getHotelId() {
            return hotelId;
        }

        public void setHotelId(String hotelId) {
            this.hotelId = hotelId;
        }

        public String getRoomId() {
            return roomId;
        }

        public void setRoomId(String roomId) {
            this.roomId = roomId;
        }

        public String getSeatNumber() {
            return seatNumber;
        }

        public void setSeatNumber(String seatNumber) {
            this.seatNumber = seatNumber;
        }

        public String getBookedAt() {
            return bookedAt;
        }

        public void setBookedAt(String bookedAt) {
            this.bookedAt = bookedAt;
        }

    }
}
