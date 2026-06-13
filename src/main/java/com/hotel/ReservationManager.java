package com.hotel;

import java.util.List;

/**
 * Interface defining the operational contract for the Hotel Reservation System.
 * Demonstrates the OOP concept of abstraction.
 */
public interface ReservationManager {
    
    /**
     * Search for available rooms of a specific type.
     */
    List<Room> searchAvailableRooms(String category);
    
    /**
     * Create a new reservation in the system.
     */
    Reservation createReservation(String guestName, String guestEmail, int roomNo, String checkIn, String checkOut, String cardNumber);
    
    /**
     * Cancel an existing reservation.
     */
    boolean cancelReservation(String reservationId);
    
    /**
     * Retrieve all current reservations.
     */
    List<Reservation> getAllReservations();
    
    /**
     * Retrieve a specific reservation by ID.
     */
    Reservation getReservationDetails(String reservationId);
}
