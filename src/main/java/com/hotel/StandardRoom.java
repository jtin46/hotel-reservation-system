package com.hotel;

import java.util.Arrays;

/**
 * Concrete subclass representing a Standard room.
 * Demonstrates inheritance and method overriding (Polymorphism).
 */
public class StandardRoom extends Room {

    public StandardRoom(int roomNo) {
        super(roomNo, 120.0, 2, Arrays.asList("High-speed Wi-Fi", "Queen Bed", "Work Desk", "Air Conditioning", "Coffee Maker"));
    }

    @Override
    public String getCategory() {
        return "Standard";
    }

    @Override
    public double calculateTotalPrice(int nights) {
        // Standard rooms have flat rates
        return getBasePrice() * nights;
    }
}
