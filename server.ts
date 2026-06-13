import express from "express";
import { execSync } from "child_process";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

const BOOKINGS_FILE = path.join(process.cwd(), "bookings_db.txt");
const PHOTOS_DIR = path.join(process.cwd(), "guest_photos");
if (!fs.existsSync(PHOTOS_DIR)) {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });
}

// Serve uploaded guest photos
app.use("/guest_photos", express.static(PHOTOS_DIR));

// In-Memory Virtual JVM Logs
let jvmLogs: string[] = [];

function addJvmLog(message: string) {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const logLine = `[JVM Thread-1] ${timestamp} >>> ${message}`;
  jvmLogs.push(logLine);
  if (jvmLogs.length > 200) {
    jvmLogs.shift();
  }
}

// Initial logs
addJvmLog("Java Virtual Machine (emulated) booting up...");
addJvmLog("Loaded core packages: java.lang, java.io, java.util, java.time");
addJvmLog("Initializing com.hotel.HotelDatabase file-based repository...");

// Dynamic Rooms Definition matching Java OOP models
interface SimulatedRoom {
  roomNo: number;
  category: "Standard" | "Deluxe" | "Suite";
  basePrice: number;
  capacity: number;
  isAvailable: boolean;
  amenities: string[];
}

const ROOMS_FILE = path.join(process.cwd(), "rooms_db.json");

const defaultRooms: SimulatedRoom[] = [
  { roomNo: 101, category: "Standard", basePrice: 3500.0, capacity: 2, isAvailable: true, amenities: ["Individual Climate Control AC", "Complimentary Himalayan Mineral Water", "Electric Kettle with Premium Tea & Coffee Bar", "High-speed Dual-band Wi-Fi (150 Mbps)", "Tata Play HD Smart TV with Premium Channels", "Modern Ensuite Shower with 24/7 Hot Water"] },
  { roomNo: 102, category: "Standard", basePrice: 3500.0, capacity: 2, isAvailable: true, amenities: ["Individual Climate Control AC", "Complimentary Himalayan Mineral Water", "Electric Kettle with Premium Tea & Coffee Bar", "High-speed Dual-band Wi-Fi (150 Mbps)", "Tata Play HD Smart TV with Premium Channels", "Modern Ensuite Shower with 24/7 Hot Water"] },
  { roomNo: 103, category: "Standard", basePrice: 3500.0, capacity: 2, isAvailable: true, amenities: ["Individual Climate Control AC", "Complimentary Himalayan Mineral Water", "Electric Kettle with Premium Tea & Coffee Bar", "High-speed Dual-band Wi-Fi (150 Mbps)", "Tata Play HD Smart TV with Premium Channels", "Modern Ensuite Shower with 24/7 Hot Water"] },
  { roomNo: 104, category: "Standard", basePrice: 3500.0, capacity: 2, isAvailable: true, amenities: ["Individual Climate Control AC", "Complimentary Himalayan Mineral Water", "Electric Kettle with Premium Tea & Coffee Bar", "High-speed Dual-band Wi-Fi (150 Mbps)", "Tata Play HD Smart TV with Premium Channels", "Modern Ensuite Shower with 24/7 Hot Water"] },
  { roomNo: 201, category: "Deluxe", basePrice: 6500.0, capacity: 3, isAvailable: true, amenities: ["Central AC with Ambient Temperature Control", "Tata Play 4K UHD Smart TV with Voice Remote", "Premium Electric Kettle & Local Indian Chai Setup", "Forest Essentials Ayurvedic Toiletries Set", "Private Balcony with Scenic Foothill Views", "Complimentary Multi-cuisine Buffet Breakfast", "Durable In-room Electronic Safety Vault"] },
  { roomNo: 202, category: "Deluxe", basePrice: 6500.0, capacity: 3, isAvailable: true, amenities: ["Central AC with Ambient Temperature Control", "Tata Play 4K UHD Smart TV with Voice Remote", "Premium Electric Kettle & Local Indian Chai Setup", "Forest Essentials Ayurvedic Toiletries Set", "Private Balcony with Scenic Foothill Views", "Complimentary Multi-cuisine Buffet Breakfast", "Durable In-room Electronic Safety Vault"] },
  { roomNo: 203, category: "Deluxe", basePrice: 6500.0, capacity: 3, isAvailable: true, amenities: ["Central AC with Ambient Temperature Control", "Tata Play 4K UHD Smart TV with Voice Remote", "Premium Electric Kettle & Local Indian Chai Setup", "Forest Essentials Ayurvedic Toiletries Set", "Private Balcony with Scenic Foothill Views", "Complimentary Multi-cuisine Buffet Breakfast", "Durable In-room Electronic Safety Vault"] },
  { roomNo: 301, category: "Suite", basePrice: 12000.0, capacity: 4, isAvailable: true, amenities: ["Expansive Two-Module Living Suite with Dining Area", "Centralized Quiet-run Climate Control AC", "Forest Essentials Luxury Spa Wellness Hamper", "Dedicated 24/7 Personal Butler On-Call", "Nespresso Espresso Coffee Station & Fine Tea Bar", "Walk-in Italian Marble Rain Shower & Deep Tub", "Complimentary VIP Club Lounge High-Tea spreads", "Complimentary Luxury Sedan Airport Shuttle service"] },
  { roomNo: 302, category: "Suite", basePrice: 12000.0, capacity: 4, isAvailable: true, amenities: ["Expansive Two-Module Living Suite with Dining Area", "Centralized Quiet-run Climate Control AC", "Forest Essentials Luxury Spa Wellness Hamper", "Dedicated 24/7 Personal Butler On-Call", "Nespresso Espresso Coffee Station & Fine Tea Bar", "Walk-in Italian Marble Rain Shower & Deep Tub", "Complimentary VIP Club Lounge High-Tea spreads", "Complimentary Luxury Sedan Airport Shuttle service"] },
];

let activeRooms: SimulatedRoom[] = [];

function loadRoomsFromFile() {
  if (fs.existsSync(ROOMS_FILE)) {
    try {
      const data = fs.readFileSync(ROOMS_FILE, "utf-8");
      activeRooms = JSON.parse(data);
      addJvmLog(`com.hotel.HotelDatabase: Loaded ${activeRooms.length} rooms from rooms_db.json successfully.`);
    } catch (err: any) {
      addJvmLog(`Error reading rooms_db.json: ${err.message}. Defaulting to initial dataset.`);
      activeRooms = [...defaultRooms];
    }
  } else {
    activeRooms = [...defaultRooms];
    saveRoomsToFile();
  }
}

function saveRoomsToFile() {
  try {
    fs.writeFileSync(ROOMS_FILE, JSON.stringify(activeRooms, null, 2), "utf-8");
    addJvmLog(`com.hotel.HotelDatabase: Saved ${activeRooms.length} rooms to rooms_db.json.`);
  } catch (err: any) {
    addJvmLog(`IOException during rooms layout serialization: ${err.message}`);
  }
}

// Initial Loading
loadRoomsFromFile();

// Re-computes occupied rooms based on flat file bookings_db.txt
function syncRoomsAvailability() {
  addJvmLog("Refreshing room entries from bookings_db.txt using com.hotel.HotelDatabase.loadRoomAvailability()...");
  
  // Set all to available first
  for (const r of activeRooms) {
    r.isAvailable = true;
  }

  if (!fs.existsSync(BOOKINGS_FILE)) {
    addJvmLog("Active flat-file database file not found. Creating empty record file...");
    fs.writeFileSync(BOOKINGS_FILE, "");
    return;
  }

  try {
    const data = fs.readFileSync(BOOKINGS_FILE, "utf-8");
    const lines = data.split("\n");
    let activeBookingsCount = 0;
    
    for (const line of lines) {
      if (!line.trim()) continue;
      const parts = line.split("\t");
      if (parts.length >= 10) {
        const roomNo = parseInt(parts[3], 10);
        const room = activeRooms.find(r => r.roomNo === roomNo);
        if (room) {
          room.isAvailable = false;
          activeBookingsCount++;
        }
      }
    }
    addJvmLog(`Database synchronization completed successfully. ${activeBookingsCount} rooms are currently occupied.`);
  } catch (error: any) {
    addJvmLog(`JVM System Exception during Database file sync: ${error.message}`);
  }
}

// Initial Sync
syncRoomsAvailability();

// API Endpoints
app.get("/api/rooms", (req, res) => {
  syncRoomsAvailability();
  res.json(activeRooms);
});

// Create a new customized room
app.post("/api/rooms", (req, res) => {
  const { roomNo, category, basePrice, capacity, amenities } = req.body;
  addJvmLog(`Operation triggered: com.hotel.HotelSystem.addCustomRoom(${roomNo}, "${category}", ${basePrice}, ${capacity})`);

  if (!roomNo || !category || !basePrice || !capacity) {
    addJvmLog("IllegalArgumentException: Missing critical room attributes");
    return res.status(400).json({ error: "Please fill out all required fields to register the room." });
  }

  const roomNum = parseInt(roomNo, 10);
  const price = parseFloat(basePrice);
  const cap = parseInt(capacity, 10);

  if (isNaN(roomNum) || isNaN(price) || isNaN(cap)) {
    addJvmLog("IllegalArgumentException: Invalid format for room number, base price, or capacity");
    return res.status(400).json({ error: "Please provide valid numerical values for Room Number, Price, and Capacity." });
  }

  if (roomNum <= 0 || price < 0 || cap <= 0) {
    addJvmLog("IllegalArgumentException: Values must be positive numbers");
    return res.status(400).json({ error: "Room number, price, and capacity must be positive numbers." });
  }

  const exists = activeRooms.some(r => r.roomNo === roomNum);
  if (exists) {
    addJvmLog(`IllegalArgumentException: Room number ${roomNum} already exists in com.hotel.HotelDatabase`);
    return res.status(400).json({ error: `Room ${roomNum} has already been registered in the database.` });
  }

  const parsedAmenities = Array.isArray(amenities)
    ? amenities.map((a: any) => String(a).trim()).filter(Boolean)
    : [];

  const newRoom: SimulatedRoom = {
    roomNo: roomNum,
    category: category,
    basePrice: price,
    capacity: cap,
    isAvailable: true,
    amenities: parsedAmenities.length > 0 ? parsedAmenities : ["Central Air Conditioning", "Complimentary Refreshments"]
  };

  activeRooms.push(newRoom);
  // Sort listings for better layout order
  activeRooms.sort((a, b) => a.roomNo - b.roomNo);
  saveRoomsToFile();
  syncRoomsAvailability();

  addJvmLog(`com.hotel.HotelDatabase: Room No ${roomNum} (${category}) registered successfully.`);
  res.json(newRoom);
});

// Create Reservation
app.post("/api/bookings", (req, res) => {
  const { guestName, guestEmail, roomNo, checkIn, checkOut, cardNumber, guestPhoto } = req.body;
  
  addJvmLog(`Operation triggered: com.hotel.HotelSystem.createReservation("${guestName}", "${guestEmail}", ${roomNo}, "${checkIn}", "${checkOut}")`);

  if (!guestName || !guestEmail || !roomNo || !checkIn || !checkOut) {
    addJvmLog("IllegalArgumentException thrown: Missing required reservation parameters.");
    return res.status(400).json({ error: "Please fill out all required booking fields." });
  }

  const room = activeRooms.find(r => r.roomNo === roomNo);
  if (!room) {
    addJvmLog(`IllegalArgumentException thrown: Room #${roomNo} does not exist in directory.`);
    return res.status(404).json({ error: "Selected room number was not found." });
  }

  if (!room.isAvailable) {
    addJvmLog(`IllegalStateException thrown: Room #${roomNo} is already occupied.`);
    return res.status(400).json({ error: "This room is already booked for the selected dates." });
  }

  // Calculate length of stay (nights) using java.time.temporal.ChronoUnit simulation
  let nights = 1;
  try {
    const date1 = new Date(checkIn);
    const date2 = new Date(checkOut);
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      nights = diffDays;
    }
    addJvmLog(`Parsed dates using java.time.LocalDate. ChronoUnit.DAYS.between() computed stay duration: ${nights} nights.`);
  } catch (err) {
    addJvmLog("Warning: Could not parse dates correctly. Defaulting stay duration to 1 night.");
  }

  // OOP Dynamic Pricing (Polymorphic behaviour simulation)
  let totalAmount = room.basePrice * nights;
  if (room.category === "Deluxe") {
    if (nights >= 4) {
      totalAmount = totalAmount * 0.95; // 5% discount
      addJvmLog(`OOP Polymorphism DeluxeRoom: Applied -5% volume discount for a stay of ${nights} nights.`);
    } else {
      addJvmLog(`OOP Polymorphism DeluxeRoom: Base rate ₹${room.basePrice}/night. Final sum: ₹${totalAmount}.`);
    }
  } else if (room.category === "Suite") {
    totalAmount += 1500.0; // One-time concierge/cleaning fee
    addJvmLog(`OOP Polymorphism SuiteRoom: ₹12000/night + ₹1500.00 standard customized concierge/cleaning fee.`);
  } else {
    addJvmLog(`OOP Polymorphism StandardRoom: Flat rate of ₹${room.basePrice}/night applied.`);
  }

  // Secure Card Masking
  const lastFour = cardNumber && cardNumber.length >= 4 ? cardNumber.slice(-4) : "0000";
  const maskedCard = `**** **** **** ${lastFour}`;

  // Generate ID with RES prefix
  const sysId = "RES-" + Math.floor(10000 + Math.random() * 90000);

  // Tab-Separated entry creation matching Java's serialize() exactly
  const timestamp = Date.now();
  const serializedLine = `${sysId}\t${guestName.replace(/\t/g, " ")}\t${guestEmail.replace(/\t/g, " ")}\t${roomNo}\t${room.category}\t${checkIn}\t${checkOut}\t${totalAmount.toFixed(1)}\ttrue\t${maskedCard}\t${timestamp}`;

  // Process and save security guest identity photo if present
  let savedPhotoUrl = null;
  if (guestPhoto && typeof guestPhoto === "string" && guestPhoto.startsWith("data:image")) {
    try {
      const matches = guestPhoto.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const imageBuffer = Buffer.from(matches[2], "base64");
        const filename = `${sysId}.jpg`;
        const filepath = path.join(PHOTOS_DIR, filename);
        fs.writeFileSync(filepath, imageBuffer);
        savedPhotoUrl = `/guest_photos/${filename}`;
        addJvmLog(`com.hotel.HotelSystem: Saved security guest identity photo successfully: ${filename}`);
      }
    } catch (photoErr: any) {
      addJvmLog(`Warning: Failed to persist guest camera snapshot: ${photoErr.message}`);
    }
  }

  try {
    fs.appendFileSync(BOOKINGS_FILE, serializedLine + "\n", "utf-8");
    addJvmLog(`BufferedWriter write success: Appended new reservation record to bookings_db.txt`);
    syncRoomsAvailability();
    
    res.json({
      reservationId: sysId,
      guestName,
      guestEmail,
      roomNo,
      roomCategory: room.category,
      checkIn,
      checkOut,
      totalAmount,
      isPaid: true,
      maskedCardNumber: maskedCard,
      bookingTimestamp: timestamp,
      photoUrl: savedPhotoUrl
    });
  } catch (err: any) {
    addJvmLog(`IOException thrown: Failed to write to flat-file database: ${err.message}`);
    res.status(500).json({ error: "Backend database File I/O exception occurred." });
  }
});

// Retrieve Bookings list
app.get("/api/bookings", (req, res) => {
  addJvmLog("Triggered: com.hotel.HotelSystem.getAllReservations()");
  if (!fs.existsSync(BOOKINGS_FILE)) {
    return res.json([]);
  }

  try {
    const data = fs.readFileSync(BOOKINGS_FILE, "utf-8");
    const lines = data.split("\n");
    const bookings = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      const parts = line.split("\t");
      if (parts.length >= 10) {
        const resId = parts[0];
        const photoFilename = `${resId}.jpg`;
        const hasPhotoFile = fs.existsSync(path.join(PHOTOS_DIR, photoFilename));
        
        bookings.push({
          reservationId: resId,
          guestName: parts[1],
          guestEmail: parts[2],
          roomNo: parseInt(parts[3], 10),
          roomCategory: parts[4],
          checkIn: parts[5],
          checkOut: parts[6],
          totalAmount: parseFloat(parts[7]),
          isPaid: parts[8] === "true",
          maskedCardNumber: parts[9],
          bookingTimestamp: parseInt(parts[10], 10) || Date.now(),
          photoUrl: hasPhotoFile ? `/guest_photos/${photoFilename}` : null
        });
      }
    }
    addJvmLog(`DESERIALIZATION SUCCESS: Parsed ${bookings.length} reservations using com.hotel.Reservation.deserialize(line).`);
    res.json(bookings);
  } catch (err: any) {
    addJvmLog(`IOException during reservation listing: ${err.message}`);
    res.status(500).json({ error: "File load exception." });
  }
});

// Cancel Reservation
app.post("/api/bookings/cancel", (req, res) => {
  const { reservationId } = req.body;
  addJvmLog(`Operation triggered: com.hotel.HotelSystem.cancelReservation("${reservationId}")`);

  if (!reservationId) {
    return res.status(400).json({ error: "Please provide a valid reservation ID." });
  }

  if (!fs.existsSync(BOOKINGS_FILE)) {
    addJvmLog(`Cancellation failed: Reservation ID "${reservationId}" was not found in empty flat file bookings_db.txt.`);
    return res.status(404).json({ error: "Reservation ID not found." });
  }

  try {
    const data = fs.readFileSync(BOOKINGS_FILE, "utf-8");
    const lines = data.split("\n");
    const updatedLines = [];
    let found = false;
    let roomNoToRelease = -1;

    for (const line of lines) {
      if (!line.trim()) continue;
      const parts = line.split("\t");
      if (parts[0] === reservationId) {
        found = true;
        roomNoToRelease = parseInt(parts[3], 10);
        addJvmLog(`Found reservation key match in bookings_db.txt: Room #${roomNoToRelease} will be set as available.`);
      } else {
        updatedLines.push(line);
      }
    }

    if (!found) {
      addJvmLog(`Cancellation failed: Reservation ID "${reservationId}" was not found inside bookings_db.txt.`);
      return res.status(404).json({ error: "No booking matches the given ID." });
    }

    // Write back and sync
    fs.writeFileSync(BOOKINGS_FILE, updatedLines.join("\n") + (updatedLines.length ? "\n" : ""), "utf-8");
    addJvmLog("BufferedWriter overwrite success: Re-wrote bookings_db.txt omitting the cancelled row.");
    syncRoomsAvailability();
    
    res.json({ success: true, message: `Reservation ${reservationId} has been successfully cancelled.` });
  } catch (err: any) {
    addJvmLog(`IOException during reservation cancellation: ${err.message}`);
    res.status(500).json({ error: "File write exception." });
  }
});

// API to serve Java Code directly to the UI code viewer
app.get("/api/javacode", (req, res) => {
  const fileName = req.query.file as string;
  const allowedFiles = [
    "ReservationManager.java",
    "Room.java",
    "StandardRoom.java",
    "DeluxeRoom.java",
    "SuiteRoom.java",
    "Reservation.java",
    "HotelDatabase.java",
    "HotelSystem.java",
    "MainConsoleApp.java"
  ];

  if (!fileName || !allowedFiles.includes(fileName)) {
    return res.status(400).json({ error: "Invalid Java filename request." });
  }

  const javaPath = path.join(process.cwd(), "src", "main", "java", "com", "hotel", fileName);
  try {
    const content = fs.readFileSync(javaPath, "utf-8");
    res.json({ fileName, content });
  } catch (err: any) {
    res.status(404).json({ error: `Could not load file ${fileName}: ` + err.message });
  }
});

// API for live JVM Logging
app.get("/api/javalogs", (req, res) => {
  res.json(jvmLogs);
});

// Clear JVM emulation logs
app.post("/api/javalogs/clear", (req, res) => {
  jvmLogs = [];
  addJvmLog("Emulated Java Virtual Machine log workspace cleared by user.");
  res.json({ success: true });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Hotel Reservation System (Express + JVM Bridge) running on http://localhost:${PORT}`);
  });
}

startServer();
