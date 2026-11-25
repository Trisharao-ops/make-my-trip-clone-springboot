package com.makemytrip.makemytrip.models;

public class RatingResponse {

    private double averageRating;
    private int totalReviews;

    public RatingResponse(double averageRating, int totalReviews) {
        this.averageRating = averageRating;
        this.totalReviews = totalReviews;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }
}
