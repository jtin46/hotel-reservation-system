package com.hotel;

import java.util.List;
import java.util.Scanner;

/**
 * Console-based Driver application to interact with the Hotel Reservation System natively in Java.
 * Demonstrates the interactive OOP architecture.
 */
public class MainConsoleApp {
    public static void main(String[] args) {
        HotelSystem system = new HotelSystem();
        Scanner scanner = new Scanner(System.in);
        boolean running = true;

        System.out.println("=================================================");
        System.out.println("   WELCOME TO COMFORT STAY HOTEL SYSTEM (JAVA)   ");
        System.out.println("=================================================");

        while (running) {
            System.out.println("\n--- MAIN MENU ---");
            System.out.println("1. View All Rooms & Availability");
            System.out.println("2. Search Rooms by Category");
            System.out.println("3. Make a New Reservation (with Payment Simulation)");
            System.out.println("4. Cancel an Active Reservation");
            System.out.println("5. View All Bookings (File Database)");
            System.out.println("6. Quit Application");
            System.out.print("Enter choice (1-6): ");

            String input = scanner.nextLine();
            switch (input) {
                case "1":
                    System.out.println("\n--- HOTEL ROOM DIRECTORY ---");
                    for (Room r : system.getAllRooms()) {
                        String status = r.isAvailable() ? "AVAILABLE" : "OCCUPIED";
                        System.out.printf("Room %d | %-8s | Price: $%.2f/night | Status: %s\n", 
                                r.getRoomNo(), r.getCategory(), r.getBasePrice(), status);
                        System.out.println("   Amenities: " + String.join(", ", r.getAmenities()));
                    }
                    break;

                case "2":
                    System.out.print("Enter Category (Standard, Deluxe, Suite): ");
                    String category = scanner.nextLine();
                    List<Room> searchRes = system.searchAvailableRooms(category);
                    System.out.println("\n--- AVAILABLE ROOMS: " + category.toUpperCase() + " ---");
                    if (searchRes.isEmpty()) {
                        System.out.println("No available rooms found in this category.");
                    } else {
                        for (Room r : searchRes) {
                            System.out.printf("Room %d - $%.2f/night - Details: %s\n", 
                                    r.getRoomNo(), r.getBasePrice(), r.toString());
                        }
                    }
                    break;

                case "3":
                    System.out.println("\n--- MAKE A RESERVATION ---");
                    System.out.print("Enter Guest full name: ");
                    String name = scanner.nextLine();
                    System.out.print("Enter Guest email address: ");
                    String email = scanner.nextLine();
                    System.out.print("Enter preferred Room number: ");
                    int roomNo;
                    try {
                        roomNo = Integer.parseInt(scanner.nextLine());
                    } catch (NumberFormatException e) {
                        System.out.println("Invalid room selection.");
                        break;
                    }

                    System.out.print("Enter Check-In date (YYYY-MM-DD): ");
                    String checkIn = scanner.nextLine();
                    System.out.print("Enter Check-Out date (YYYY-MM-DD): ");
                    String checkOut = scanner.nextLine();
                    System.out.print("Enter Credit Card number for processing (Simulated payment): ");
                    String card = scanner.nextLine();

                    try {
                        System.out.println("\n>>> Processing simulated secure payment gateway API...");
                        Reservation res = system.createReservation(name, email, roomNo, checkIn, checkOut, card);
                        System.out.println("\n=== RESERVATION STAMPED SUCCESSFULLY ===");
                        System.out.println("Reservation ID : " + res.getReservationId());
                        System.out.println("Room Number    : " + res.getRoomNo());
                        System.out.println("Guest Name     : " + res.getGuestName());
                        System.out.println("Total Paid     : $" + res.getTotalAmount());
                        System.out.println("Payment Method : Visa/Mastercard (" + res.getMaskedCardNumber() + ")");
                        System.out.println("File Database  : Stored securely in bookings_db.txt");
                    } catch (Exception e) {
                        System.out.println("\n❌ FAILED TO CREATE RESERVATION: " + e.getMessage());
                    }
                    break;

                case "4":
                    System.out.println("\n--- CANCEL RESERVATION ---");
                    System.out.print("Enter your 8-character Reservation ID (e.g. RES-12345): ");
                    String resId = scanner.nextLine();
                    boolean cancelled = system.cancelReservation(resId);
                    if (cancelled) {
                        System.out.println("\nSUCCESS: Reservation " + resId + " cancelled and room marked as available.");
                    } else {
                        System.out.println("\nERROR: No active reservation found under that ID.");
                    }
                    break;

                case "5":
                    System.out.println("\n--- HISTORICAL RESERVATION DATABASE ---");
                    List<Reservation> bookings = system.getAllReservations();
                    if (bookings.isEmpty()) {
                        System.out.println("The reservation flat-file is currently empty.");
                    } else {
                        System.out.printf("%-11s | %-15s | %-5s | %-12s | %-12s | %-8s\n", 
                                          "ID", "Guest Name", "Room", "Check-in", "Check-out", "Amount");
                        System.out.println("-----------------------------------------------------------------------------");
                        for (Reservation r : bookings) {
                            System.out.printf("%-11s | %-15s | %-5d | %-12s | %-12s | $%-8.2f\n", 
                                              r.getReservationId(), r.getGuestName(), r.getRoomNo(), 
                                              r.getCheckIn(), r.getCheckOut(), r.getTotalAmount());
                        }
                    }
                    break;

                case "6":
                    System.out.println("\nThank you for using Comfort Stay. Exiting CLI...");
                    running = false;
                    break;

                default:
                    System.out.println("Invalid selection. Please input a number between 1 and 6.");
            }
        }
        scanner.close();
    }
}
