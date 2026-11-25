package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.format.annotation.DateTimeFormat;

@Document(collection = "pricing_rules")
public class PricingRule {

    @Id
    private String id;
    private String targetType;   // "HOTEL", "FLIGHT", or "ALL"
    private String targetId;     // Specific Hotel/Flight ID, or "ALL"

    private String name;
    private String ruleName;

    private Double priceMultiplier;
    private boolean active;

    private String startDate;
    private String endDate;

    public PricingRule() {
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

    public String getName() {
        return name != null ? name : ruleName;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRuleName() {
        return ruleName != null ? ruleName : name;
    }

    public void setRuleName(String ruleName) {
        this.ruleName = ruleName;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    public Double getPriceMultiplier() {
        return priceMultiplier != null ? priceMultiplier : 1.0;
    }

    public void setPriceMultiplier(Double priceMultiplier) {
        this.priceMultiplier = priceMultiplier;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
