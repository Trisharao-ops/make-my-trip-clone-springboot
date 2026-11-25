package com.makemytrip.makemytrip.models;

import java.util.List;

public class RecommendationItem {

    private String id;
    private String type;         // "HOTEL" or "FLIGHT"
    private String title;        // Hotel Name or Flight Number/Route
    private String location;     // Hotel Location or Flight Destination
    private double price;        // Base price
    private List<String> tags;   // e.g., ["beach", "tropical"]
    private String reason;
    private double matchScore;

    public RecommendationItem() {
    }

    public RecommendationItem(String id, String type, String title, String location, double price, List<String> tags, String reason, double matchScore) {
        this.id = id;
        this.type = type;
        this.title = title;
        this.location = location;
        this.price = price;
        this.tags = tags;
        this.reason = reason;
        this.matchScore = matchScore;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public double getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(double matchScore) {
        this.matchScore = matchScore;
    }
}
