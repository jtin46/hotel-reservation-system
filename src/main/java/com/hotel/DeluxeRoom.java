package com.hotel;

import java.util.Arrays;

/**
 * Concrete subclass representing a Deluxe room.
 * Demonstrates inheritance and custom behavior properties.
 */
public class DeluxeRoom extends Room {

    public DeluxeRoom(int roomNo) {
        super(roomNo, 199.0, 3, Arrays.asList("King Bed", "Ocean View Balcony", "Premium Mini-bar", "Smart 4K TV", "Free Breakfast Buffet", "Bath Tub"));
    }

    @Override
    public String getCategory() {
        return "Deluxe";
    }

    @Override
    public double calculateTotalPrice(int nights) {
        // Deluxe rooms offer an automatic 5% discount for bookings equal to or over 4 nights!
        double subtotal = getBasePrice() * nights;
        if (nights >= 4) {
            return subtotal * 0.95; // 5% discount
        }
        return subtotal;
    }
}
