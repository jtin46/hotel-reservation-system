package com.hotel;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

/**
 * Handles database simulation using File I/O.
 * Implements persistent storage for bookings and tracks rooms state.
 * Demonstrates the OOP principles of encapsulation, data flow, and file separation.
 */
public class HotelDatabase {
    private static final String BOOKINGS_FILE = "bookings_db.txt";
    private final List<Room> rooms;

    public HotelDatabase() {
        this.rooms = new ArrayList<>();
        initializeRooms();
        loadRoomAvailability();
    }

    /**
     * Set up our preset hotel rooms representing standard, deluxe, and suite types.
     */
    private void initializeRooms() {
        // Standard rooms (100 series)
        rooms.add(new StandardRoom(101));
        rooms.add(new StandardRoom(102));
        rooms.add(new StandardRoom(103));
        rooms.add(new StandardRoom(104));

        // Deluxe rooms (200 series)
        rooms.add(new DeluxeRoom(201));
        rooms.add(new DeluxeRoom(202));
        rooms.add(new DeluxeRoom(203));

        // Suites (30 series)
        rooms.add(new SuiteRoom(301));
        rooms.add(new SuiteRoom(302));
    }

    /**
     * Loops through booked reservations to determine which rooms are currently occupied/blocked.
     */
    public void loadRoomAvailability() {
        // Reset all rooms to available first
        for (Room r : rooms) {
            r.setAvailable(true);
        }

        List<Reservation> bookings = loadAllReservations();
        for (Reservation res : bookings) {
            for (Room r : rooms) {
                if (r.getRoomNo() == res.getRoomNo()) {
                    r.setAvailable(false);
                }
            }
        }
    }

    public List<Room> getAllRooms() {
        return rooms;
    }

    /**
     * Writes a new reservation to bookings_db.txt
     */
    public synchronized boolean saveReservation(Reservation res) {
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(BOOKINGS_FILE, true))) {
            writer.write(res.serialize());
            writer.newLine();
            
            // Mark the corresponding room as unavailable
            for (Room r : rooms) {
                if (r.getRoomNo() == res.getRoomNo()) {
                    r.setAvailable(false);
                    break;
                }
            }
            return true;
        } catch (IOException e) {
            System.err.println("Database Error saving reservation: " + e.getMessage());
            return false;
        }
    }

    /**
     * Filters or cancels a reservation in bookings_db.txt by saving all BUT that one.
     */
    public synchronized boolean cancelReservation(String reservationId) {
        List<Reservation> allReservations = loadAllReservations();
        boolean found = false;
        int targetRoomNo = -1;

        List<Reservation> updatedList = new ArrayList<>();
        for (Reservation res : allReservations) {
            if (res.getReservationId().equalsIgnoreCase(reservationId)) {
                found = true;
                targetRoomNo = res.getRoomNo();
            } else {
                updatedList.add(res);
            }
        }

        if (!found) {
            return false;
        }

        // Rewrite entire file
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(BOOKINGS_FILE, false))) {
            for (Reservation res : updatedList) {
                writer.write(res.serialize());
                writer.newLine();
            }

            // Mark the room as available again
            if (targetRoomNo != -1) {
                for (Room r : rooms) {
                    if (r.getRoomNo() == targetRoomNo) {
                        r.setAvailable(true);
                        break;
                    }
                }
            }
            return true;
        } catch (IOException e) {
            System.err.println("Database Error updating reservation file on cancellation: " + e.getMessage());
            return false;
        }
    }

    /**
     * Reads and parses reservations from bookings_db.txt
     */
    public List<Reservation> loadAllReservations() {
        List<Reservation> list = new ArrayList<>();
        File file = new File(BOOKINGS_FILE);
        
        if (!file.exists()) {
            return list;
        }

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = reader.readLine()) != null) {
                Reservation res = Reservation.deserialize(line);
                if (res != null) {
                    list.add(res);
                }
            }
        } catch (IOException e) {
            System.err.println("Database Error loading reservations: " + e.getMessage());
        }
        return list;
    }
}
