package com.hotel;

import java.util.List;

/**
 * Abstract base class representing a Room.
 * Demonstrates the OOP concept of Inheritance and Polymorphism.
 */
public abstract class Room {
    private final int roomNo;
    private final double basePrice;
    private boolean isAvailable;
    private final int capacity;
    private final List<String> amenities;

    public Room(int roomNo, double basePrice, int capacity, List<String> amenities) {
        this.roomNo = roomNo;
        this.basePrice = basePrice;
        this.isAvailable = true;
        this.capacity = capacity;
        this.amenities = amenities;
    }

    // Encapsulation - getters and setters
    public int getRoomNo() {
        return roomNo;
    }

    public double getBasePrice() {
        return basePrice;
    }

    public boolean isAvailable() {
        return isAvailable;
    }

    public void setAvailable(boolean available) {
        isAvailable = available;
    }

    public int getCapacity() {
        return capacity;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    // Abstract methods to be overridden by subclasses (Polymorphism)
    public abstract String getCategory();
    
    /**
     * Calculates pricing based on reservation length. Overrideable for custom pricing.
     */
    public abstract double calculateTotalPrice(int nights);

    @Override
    public String toString() {
        return String.format("Room #%d [%s] - $%.2f/night (Max: %d)", roomNo, getCategory(), basePrice, capacity);
    }
}
