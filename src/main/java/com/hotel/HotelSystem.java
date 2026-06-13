package com.hotel;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Controller class coordinating hotel inventory and reservation logic.
 * Implements ReservationManager interface (Polymorphic controller pattern).
 */
public class HotelSystem implements ReservationManager {
    private final HotelDatabase database;
    private final Random random;

    public HotelSystem() {
        this.database = new HotelDatabase();
        this.random = new Random();
    }

    /**
     * Helper to get list of all rooms.
     */
    public List<Room> getAllRooms() {
        return database.getAllRooms();
    }

    @Override
    public List<Room> searchAvailableRooms(String category) {
        // Reload availability to be fresh
        database.loadRoomAvailability();
        
        List<Room> result = new ArrayList<>();
        for (Room room : database.getAllRooms()) {
            if (room.isAvailable()) {
                if (category == null || category.equalsIgnoreCase("All") || room.getCategory().equalsIgnoreCase(category)) {
                    result.add(room);
                }
            }
        }
        return result;
    }

    @Override
    public Reservation createReservation(String guestName, String guestEmail, int roomNo, String checkIn, String checkOut, String cardNumber) {
        if (guestName == null || guestName.trim().isEmpty() || guestEmail == null || guestEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Guest details cannot be empty.");
        }

        // Find standard room
        Room selectedRoom = null;
        for (Room r : database.getAllRooms()) {
            if (r.getRoomNo() == roomNo) {
                selectedRoom = r;
                break;
            }
        }

        if (selectedRoom == null) {
            throw new IllegalArgumentException("Room " + roomNo + " does not exist.");
        }

        if (!selectedRoom.isAvailable()) {
            throw new IllegalStateException("Room " + roomNo + " is already booked.");
        }

        // Parse dates and calculate number of nights
        int nights = 1;
        try {
            LocalDate d1 = LocalDate.parse(checkIn);
            LocalDate d2 = LocalDate.parse(checkOut);
            long days = ChronoUnit.DAYS.between(d1, d2);
            if (days > 0) {
                nights = (int) days;
            }
        } catch (Exception e) {
            // Fallback to 1 night if date math is corrupted
            System.err.println("Note: Invalid date structure; defaulting stay to 1 night.");
        }

        double totalAmount = selectedRoom.calculateTotalPrice(nights);
        
        // Generate a clean reservation ID
        String reservationId = "RES-" + (10000 + random.nextInt(90000));
        
        // Mask credit card
        String maskedCard = "Card details secured";
        if (cardNumber != null && cardNumber.length() >= 4) {
             maskedCard = "**** **** **** " + cardNumber.substring(cardNumber.length() - 4);
        }

        Reservation newRev = new Reservation(reservationId, guestName, guestEmail, roomNo, selectedRoom.getCategory(), 
                                             checkIn, checkOut, totalAmount, true, maskedCard);
        
        boolean saved = database.saveReservation(newRev);
        if (saved) {
            return newRev;
        } else {
            throw new RuntimeException("Underlying File system write failed.");
        }
    }

    @Override
    public boolean cancelReservation(String reservationId) {
        if (reservationId == null || reservationId.trim().isEmpty()) {
            return false;
        }
        return database.cancelReservation(reservationId);
    }

    @Override
    public List<Reservation> getAllReservations() {
        return database.loadAllReservations();
    }

    @Override
    public Reservation getReservationDetails(String reservationId) {
        for (Reservation res : database.loadAllReservations()) {
            if (res.getReservationId().equalsIgnoreCase(reservationId)) {
                return res;
            }
        }
        return null;
    }
}
