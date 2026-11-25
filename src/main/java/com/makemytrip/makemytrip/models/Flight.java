package com.makemytrip.makemytrip.models;

import java.util.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "flight")
public class Flight {

    @Id
    private String _id;
    private String flightName;
    private String from;
    private String to;
    private String departureTime;
    private String arrivalTime;
    private double price;
    private int availableSeats;
    private String status;
    private String delayReason;
    private String revisedDepartureTime;
    private String estimatedArrivalTime;
    private List<Seat> seats;
    private Map<String, List<Seat>> seatsByDate = new HashMap<>();
    private List<PriceHistory> priceHistory = new ArrayList<>();
    private List<PriceFreeze> activeFreezes = new ArrayList<>();
    private List<String> tags;

    public static class PriceHistory {

        private String date;
        private double price;

        public PriceHistory() {
        }

        public PriceHistory(String date, double price) {
            this.date = date;
            this.price = price;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public double getPrice() {
            return price;
        }

        public void setPrice(double price) {
            this.price = price;
        }
    }

    public static class PriceFreeze {

        private String freezeId;
        private String userId;
        private double frozenPrice;
        private String expiresAt;

        public PriceFreeze() {
        }

        public PriceFreeze(String freezeId, String userId, double frozenPrice, String expiresAt) {
            this.freezeId = freezeId;
            this.userId = userId;
            this.frozenPrice = frozenPrice;
            this.expiresAt = expiresAt;
        }

        public String getFreezeId() {
            return freezeId;
        }

        public String getUserId() {
            return userId;
        }

        public double getFrozenPrice() {
            return frozenPrice;
        }

        public String getExpiresAt() {
            return expiresAt;
        }
    }

    // Getters and Setters for Dynamic Pricing fields
    public List<PriceHistory> getPriceHistory() {
        return priceHistory;
    }

    public void setPriceHistory(List<PriceHistory> priceHistory) {
        this.priceHistory = priceHistory;
    }

    public List<PriceFreeze> getActiveFreezes() {
        return activeFreezes;
    }

    public void setActiveFreezes(List<PriceFreeze> activeFreezes) {
        this.activeFreezes = activeFreezes;
    }

    public Map<String, List<Seat>> getSeatsByDate() {
        return seatsByDate;
    }

    public void setSeatsByDate(Map<String, List<Seat>> seatsByDate) {
        this.seatsByDate = seatsByDate;
    }

    public String getId() {
        return _id;
    }

    public void setId(String id) {
        this._id = id;
    }

    public String getFlightName() {
        return flightName;
    }

    public void setFlightName(String flightName) {
        this.flightName = flightName;
    }

    public String getFrom() {
        return from;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public String getTo() {
        return to;
    }

    public void setTo(String to) {
        this.to = to;
    }

    public String getDepartureTime() {
        return departureTime;
    }

    public void setDepartureTime(String departureTime) {
        this.departureTime = departureTime;
    }

    public String getArrivalTime() {
        return arrivalTime;
    }

    public void setArrivalTime(String arrivalTime) {
        this.arrivalTime = arrivalTime;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public int getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(int availableSeats) {
        this.availableSeats = availableSeats;
    }

    public String getDelayReason() {
        return delayReason;
    }

    public void setDelayReason(String delayReason) {
        this.delayReason = delayReason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRevisedDepartureTime() {
        return revisedDepartureTime;
    }

    public void setRevisedDepartureTime(String revisedDepartureTime) {
        this.revisedDepartureTime = revisedDepartureTime;
    }

    public String getEstimatedArrivalTime() {
        return estimatedArrivalTime;
    }

    public void setEstimatedArrivalTime(String estimatedArrivalTime) {
        this.estimatedArrivalTime = estimatedArrivalTime;
    }

    public List<Seat> getSeats() {
        return seats;
    }

    public void setSeats(List<Seat> seats) {
        this.seats = seats;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public String getOrigin() {
        return from;
    }

    public void setOrigin(String origin) {
        this.from = origin;
    }

    public String getDestination() {
        return to;
    }

    public void setDestination(String destination) {
        this.to = destination;
    }
}
