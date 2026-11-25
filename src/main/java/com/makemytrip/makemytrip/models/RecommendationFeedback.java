package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "recommendation_feedback")
public class RecommendationFeedback {

    @Id
    private String id;
    private String userId;
    private String itemId;        // Hotel ID or Flight ID
    private String itemType;      // "HOTEL" or "FLIGHT"
    private String feedbackType;  // "LIKE", "DISLIKE", or "DISMISS"
    private LocalDateTime timestamp = LocalDateTime.now();

    public RecommendationFeedback() {
    }

    public RecommendationFeedback(String userId, String itemId, String itemType, String feedbackType) {
        this.userId = userId;
        this.itemId = itemId;
        this.itemType = itemType;
        this.feedbackType = feedbackType;
        this.timestamp = LocalDateTime.now();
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

    public String getItemId() {
        return itemId;
    }

    public void setItemId(String itemId) {
        this.itemId = itemId;
    }

    public String getItemType() {
        return itemType;
    }

    public void setItemType(String itemType) {
        this.itemType = itemType;
    }

    public String getFeedbackType() {
        return feedbackType;
    }

    public void setFeedbackType(String feedbackType) {
        this.feedbackType = feedbackType;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
