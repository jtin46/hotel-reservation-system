package com.hotel;

/**
 * Class representing a reservation made in the system.
 * Demonstrates high encapsulation and data modeling.
 */
public class Reservation {
    private final String reservationId;
    private final String guestName;
    private final String guestEmail;
    private final int roomNo;
    private final String roomCategory;
    private final String checkIn;
    private final String checkOut;
    private final double totalAmount;
    private boolean isPaid;
    private final String maskedCardNumber;
    private final long bookingTimestamp;

    public Reservation(String reservationId, String guestName, String guestEmail, int roomNo, String roomCategory, 
                       String checkIn, String checkOut, double totalAmount, boolean isPaid, String maskedCardNumber) {
        this.reservationId = reservationId;
        this.guestName = guestName;
        this.guestEmail = guestEmail;
        this.roomNo = roomNo;
        this.roomCategory = roomCategory;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
        this.totalAmount = totalAmount;
        this.isPaid = isPaid;
        this.maskedCardNumber = maskedCardNumber;
        this.bookingTimestamp = System.currentTimeMillis();
    }

    // Encapsulation via getter methods
    public String getReservationId() {
        return reservationId;
    }

    public String getGuestName() {
        return guestName;
    }

    public String getGuestEmail() {
        return guestEmail;
    }

    public int getRoomNo() {
        return roomNo;
    }

    public String getRoomCategory() {
        return roomCategory;
    }

    public String getCheckIn() {
        return checkIn;
    }

    public String getCheckOut() {
        return checkOut;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public boolean isPaid() {
        return isPaid;
    }

    public void setPaid(boolean paid) {
        isPaid = paid;
    }

    public String getMaskedCardNumber() {
        return maskedCardNumber;
    }

    public long getBookingTimestamp() {
        return bookingTimestamp;
    }

    /**
     * Serializes reservation to a TSV (Tab Separated Values)/delimited string for file storage.
     * Demonstrates file format data structures.
     */
    public String serialize() {
        return String.join("\t",
                reservationId,
                guestName.replace("\t", " "),
                guestEmail.replace("\t", " "),
                String.valueOf(roomNo),
                roomCategory,
                checkIn,
                checkOut,
                String.valueOf(totalAmount),
                String.valueOf(isPaid),
                maskedCardNumber,
                String.valueOf(bookingTimestamp)
        );
    }

    /**
     * Companion method to reconstruct a reservation from a file line.
     */
    public static Reservation deserialize(String line) {
        if (line == null || line.trim().isEmpty()) return null;
        String[] parts = line.split("\t");
        if (parts.length < 10) return null; // Protect against corrupted rows
        
        String id = parts[0];
        String name = parts[1];
        String email = parts[2];
        int num = Integer.parseInt(parts[3]);
        String category = parts[4];
        String cIn = parts[5];
        String cOut = parts[6];
        double amt = Double.parseDouble(parts[7]);
        boolean paid = Boolean.parseBoolean(parts[8]);
        String card = parts[9];
        
        return new Reservation(id, name, email, num, category, cIn, cOut, amt, paid, card);
    }
}
