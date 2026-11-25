package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "price_history")
public class PriceHistory {

    @Id
    private String id;
    private String targetType; // "HOTEL" or "FLIGHT"
    private String targetId;   // Hotel ID or Flight ID
    private double calculatedPrice;
    private String appliedRuleName;
    private LocalDateTime timestamp;

    public PriceHistory() {
    }

    public PriceHistory(String targetType, String targetId, double calculatedPrice, String appliedRuleName, LocalDateTime timestamp) {
        this.targetType = targetType;
        this.targetId = targetId;
        this.calculatedPrice = calculatedPrice;
        this.appliedRuleName = appliedRuleName;
        this.timestamp = timestamp;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTargetType() {
        return targetType;
    }

    public void setTargetType(String targetType) {
        this.targetType = targetType;
    }

    public String getTargetId() {
        return targetId;
    }

    public void setTargetId(String targetId) {
        this.targetId = targetId;
    }

    public double getCalculatedPrice() {
        return calculatedPrice;
    }

    public void setCalculatedPrice(double calculatedPrice) {
        this.calculatedPrice = calculatedPrice;
    }

    public String getAppliedRuleName() {
        return appliedRuleName;
    }

    public void setAppliedRuleName(String appliedRuleName) {
        this.appliedRuleName = appliedRuleName;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
