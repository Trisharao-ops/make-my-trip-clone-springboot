package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "price_freezes")
public class PriceFreeze {

    @Id
    private String id;
    private String userId;
    private String targetType; // "HOTEL" or "FLIGHT"
    private String targetId;   // Hotel ID or Flight ID
    private double frozenPrice;
    private LocalDateTime frozenAt;
    private LocalDateTime expiresAt;
    private boolean used;

    public PriceFreeze() {
    }

    public PriceFreeze(String userId, String targetType, String targetId, double frozenPrice, int freezeDurationHours) {
        this.userId = userId;
        this.targetType = targetType;
        this.targetId = targetId;
        this.frozenPrice = frozenPrice;
        this.frozenAt = LocalDateTime.now();
        this.expiresAt = this.frozenAt.plusHours(freezeDurationHours);
        this.used = false;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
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

    public double getFrozenPrice() {
        return frozenPrice;
    }

    public void setFrozenPrice(double frozenPrice) {
        this.frozenPrice = frozenPrice;
    }

    public LocalDateTime getFrozenAt() {
        return frozenAt;
    }

    public void setFrozenAt(LocalDateTime frozenAt) {
        this.frozenAt = frozenAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public boolean isUsed() {
        return used;
    }

    public void setUsed(boolean used) {
        this.used = used;
    }

    public boolean isValid() {
        return !used && LocalDateTime.now().isBefore(expiresAt);
    }
}
