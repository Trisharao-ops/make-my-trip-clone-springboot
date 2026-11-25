package com.makemytrip.makemytrip.models;

import java.util.List;

public class RoomType {

    private String id;
    private String name;
    private double pricePerNight;
    private String description;
    private List<String> images;
    private int availableCount;

    public RoomType() {
    }

    public RoomType(String id, String name, double pricePerNight, String description, List<String> images, int availableCount) {
        this.id = id;
        this.name = name;
        this.pricePerNight = pricePerNight;
        this.description = description;
        this.images = images;
        this.availableCount = availableCount;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getPricePerNight() {
        return pricePerNight;
    }

    public void setPricePerNight(double pricePerNight) {
        this.pricePerNight = pricePerNight;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }

    public int getAvailableCount() {
        return availableCount;
    }

    public void setAvailableCount(int availableCount) {
        this.availableCount = availableCount;
    }
}
