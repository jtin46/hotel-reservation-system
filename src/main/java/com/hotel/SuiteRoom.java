package com.hotel;

import java.util.Arrays;

/**
 * Concrete subclass representing a Suite room.
 * Demonstrates advanced inheritance with unique fees or pricing behaviors.
 */
public class SuiteRoom extends Room {

    public SuiteRoom(int roomNo) {
        super(roomNo, 349.0, 4, Arrays.asList("Master Bedroom & Living Suite", "Private Jacuzzi", "24/7 Personal Butler Service", "Panoramic Skyline views", "Complimentary Spa & Sauna Access", "Espresso Station"));
    }

    @Override
    public String getCategory() {
        return "Suite";
    }

    @Override
    public double calculateTotalPrice(int nights) {
        // Suite stays have a one-time concierge & cleaning fee of $50.00
        double roomCost = getBasePrice() * nights;
        return roomCost + 50.0;
    }
}
