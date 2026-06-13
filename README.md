# Comfort Stay - Hotel Reservation Portal

Comfort Stay is a full-stack, responsive hotel room booking and management dashboard. Designed with elegant Swiss typography, custom fluid animations, and robust physical checkout features, this portal handles the entire lifecycle of booking registration and auditing.

---

## 🌟 Core Features

- **Dynamic Room Registry Explorer**
  Explore available Standard, Deluxe, and Suite rooms. View live base pricing (INR), guest capacity space, and comprehensive in-room specifications and amenities.

- **Mandatory Guest Verification Snapshot**
  For enhanced security auditing and card validation, guests must click a live selfie verification photo using their webcam before completing checkout.

- **Durable Flat-File Ledger Ledger-Logs**
  Bookings are saved instantly to a local, structured flat-file database using sequential serialized logs.

- **Comprehensive Report Generation & Downloads**
  Administrators can download customized report datasets in standard Microsoft Excel compatible CSV format:
  1. *Complete Database Ledger Log*: Exports all registered checkout logs.
  2. *Specific Date Occupancy Report*: Exports bookings active on any coordinate day.
  3. *Monthly Revenue & Check-In Report*: Exports bookings matching any target month.

- **Guest Verification Viewer**
  The hotel management tab includes real-time index lists with zoomable guest selfie thumbnails, live transaction details, and system cancellations.

---

1. Install dependencies:
   `npm install`

2. Run the app:
   `npm run dev`
