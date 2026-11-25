package com.makemytrip.makemytrip.models;

public class Seat {

    private String seatNumber;
    private String category;
    private double extraPrice;
    private boolean isBooked;

    public Seat() {
    }

    public Seat(String seatNumber, String category, double extraPrice, boolean isBooked) {
        this.seatNumber = seatNumber;
        this.category = category;
        this.extraPrice = extraPrice;
        this.isBooked = isBooked;
    }

    // Getters and Setters
    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public double getExtraPrice() {
        return extraPrice;
    }

    public void setExtraPrice(double extraPrice) {
        this.extraPrice = extraPrice;
    }

    public boolean isBooked() {
        return isBooked;
    }

    public void setBooked(boolean booked) {
        isBooked = booked;
    }
}
