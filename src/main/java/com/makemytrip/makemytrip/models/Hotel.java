package com.makemytrip.makemytrip.models;

import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

@Document(collection = "hotels")
public class Hotel {

    @Id
    @JsonProperty("_id")
    private String _id;

    @JsonProperty("hotelName")
    private String hotelName;

    private String location;
    private double pricePerNight;
    private int availableRooms;
    private String amenities;
    private List<RoomType> roomTypes = new ArrayList<>();
    private List<String> tags = new ArrayList<>();

    public Hotel() {
    }

    // Default ID mapping
    public String getId() {
        return _id;
    }

    public void setId(String id) {
        this._id = id;
    }

    public String getHotelName() {
        return hotelName;
    }

    public void setHotelName(String hotelName) {
        this.hotelName = hotelName;
    }

    @JsonIgnore
    public String gethotelName() {
        return hotelName;
    }

    @JsonIgnore
    public void sethotelName(String hotelName) {
        this.hotelName = hotelName;
    }

    @JsonIgnore
    public String getName() {
        return hotelName;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public double getPricePerNight() {
        return pricePerNight;
    }

    public void setPricePerNight(double pricePerNight) {
        this.pricePerNight = pricePerNight;
    }

    public int getAvailableRooms() {
        return availableRooms;
    }

    public void setAvailableRooms(int availableRooms) {
        this.availableRooms = availableRooms;
    }

    public String getAmenities() {
        return amenities;
    }

    public void setAmenities(String amenities) {
        this.amenities = amenities;
    }

    @JsonIgnore
    public String getamenities() {
        return amenities;
    }

    @JsonIgnore
    public void setamenities(String amenities) {
        this.amenities = amenities;
    }

    public List<RoomType> getRoomTypes() {
        return roomTypes;
    }

    public void setRoomTypes(List<RoomType> roomTypes) {
        this.roomTypes = roomTypes != null ? roomTypes : new ArrayList<>();
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags != null ? tags : new ArrayList<>();
    }
}
