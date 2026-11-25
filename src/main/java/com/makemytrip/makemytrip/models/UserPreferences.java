package com.makemytrip.makemytrip.models;

public class UserPreferences {

    private String preferredSeatType; // "WINDOW", "AISLE", "EXTRA_LEGROOM"
    private String preferredBedType;  // "KING", "TWIN"

    public UserPreferences() {
    }

    public UserPreferences(String preferredSeatType, String preferredBedType) {
        this.preferredSeatType = preferredSeatType;
        this.preferredBedType = preferredBedType;
    }

    public String getPreferredSeatType() {
        return preferredSeatType;
    }

    public void setPreferredSeatType(String preferredSeatType) {
        this.preferredSeatType = preferredSeatType;
    }

    public String getPreferredBedType() {
        return preferredBedType;
    }

    public void setPreferredBedType(String preferredBedType) {
        this.preferredBedType = preferredBedType;
    }
}
