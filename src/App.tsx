import { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Building2, 
  Calendar, 
  CreditCard, 
  FolderLock, 
  History, 
  Mail, 
  Search, 
  Trash2, 
  User, 
  Users, 
  X, 
  CheckCircle2, 
  Info,
  RefreshCw,
  Plus,
  PlusCircle,
  Download,
  FileText,
  Camera,
  CameraOff
} from "lucide-react";

interface Room {
  roomNo: number;
  category: "Standard" | "Deluxe" | "Suite";
  basePrice: number;
  capacity: number;
  isAvailable: boolean;
  amenities: string[];
}

interface Reservation {
  reservationId: string;
  guestName: string;
  guestEmail: string;
  roomNo: number;
  roomCategory: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  isPaid: boolean;
  maskedCardNumber: string;
  bookingTimestamp: number;
  photoUrl?: string | null;
}

export default function App() {
  // Tab Management
  const [activeTab, setActiveTab] = useState<"book" | "manage" | "admin">("book");
  
  // Data State
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Reservation[]>([]);
  
  // Filtering & Selected Room
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  
  // Booking Form State
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [checkIn, setCheckIn] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [checkOut, setCheckOut] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [cardNumber, setCardNumber] = useState("");
  const [cvv, setCvv] = useState("");
  
  // Feedback Messages
  const [successBooking, setSuccessBooking] = useState<Reservation | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Guest Identity Camera States & Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedGuestPhoto, setSelectedGuestPhoto] = useState<string | null>(null);

  // Add Room States
  const [addRoomNo, setAddRoomNo] = useState("");
  const [addCategory, setAddCategory] = useState<"Standard" | "Deluxe" | "Suite">("Standard");
  const [addBasePrice, setAddBasePrice] = useState("");
  const [addCapacity, setAddCapacity] = useState("2");
  const [addAmenities, setAddAmenities] = useState<string[]>([
    "Individual Climate Control AC", 
    "Complimentary Himalayan Mineral Water",
    "Free High-speed Wi-Fi (150 Mbps)"
  ]);
  const [customAmenity, setCustomAmenity] = useState("");
  const [addRoomSuccessMsg, setAddRoomSuccessMsg] = useState<string | null>(null);
  const [addRoomErrorMsg, setAddRoomErrorMsg] = useState<string | null>(null);
  const [isAddingRoom, setIsAddingRoom] = useState(false);

  // Download booking report states
  const [reportDate, setReportDate] = useState("");
  const [reportMonth, setReportMonth] = useState("");
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const convertToCSV = (reservations: Reservation[]): string => {
    const headers = ["Reservation ID", "Guest Name", "Guest Email", "Room No", "Room Category", "Check-In", "Check-Out", "Amount Paid (INR)", "Payment Status", "Card Number", "Booking Date"];
    
    const rows = reservations.map(b => {
      const formattedDate = new Date(b.bookingTimestamp).toLocaleDateString('en-IN');
      return [
        b.reservationId,
        `"${b.guestName.replace(/"/g, '""')}"`,
        b.guestEmail,
        b.roomNo,
        b.roomCategory,
        b.checkIn,
        b.checkOut,
        b.totalAmount.toFixed(2),
        b.isPaid ? "PAID" : "PENDING",
        b.maskedCardNumber,
        formattedDate
      ];
    });

    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const triggerDownload = (csvContent: string, fileName: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllBookings = () => {
    setExportError(null);
    setExportSuccess(null);
    if (bookings.length === 0) {
      setExportError("There are no bookings available in the system database to download.");
      return;
    }
    const csvContent = convertToCSV(bookings);
    triggerDownload(csvContent, "all_hotel_bookings_report.csv");
    setExportSuccess("Successfully downloaded all booking records.");
  };

  const downloadBookingsByDate = () => {
    setExportError(null);
    setExportSuccess(null);
    if (!reportDate) {
      setExportError("Please specify a valid date to generate the report.");
      return;
    }
    
    // Filter bookings where the selected date overlaps with checkIn or checkOut
    const filtered = bookings.filter(b => {
      return reportDate >= b.checkIn && reportDate <= b.checkOut;
    });

    if (filtered.length === 0) {
      setExportError(`No active bookings found for date ${reportDate}.`);
      return;
    }

    const csvContent = convertToCSV(filtered);
    triggerDownload(csvContent, `bookings_report_date_${reportDate}.csv`);
    setExportSuccess(`Successfully downloaded ${filtered.length} booking(s) active on ${reportDate}.`);
  };

  const downloadBookingsByMonth = () => {
    setExportError(null);
    setExportSuccess(null);
    if (!reportMonth) {
      setExportError("Please select a target month for the report.");
      return;
    }

    // Filter bookings where checkIn or checkOut is within this month (YYYY-MM)
    const filtered = bookings.filter(b => {
      return b.checkIn.startsWith(reportMonth) || b.checkOut.startsWith(reportMonth);
    });

    if (filtered.length === 0) {
      setExportError(`No bookings found starting or ending in ${reportMonth}.`);
      return;
    }

    const csvContent = convertToCSV(filtered);
    triggerDownload(csvContent, `bookings_report_month_${reportMonth}.csv`);
    setExportSuccess(`Successfully downloaded ${filtered.length} booking(s) for ${reportMonth}.`);
  };

  // Common quick-add amenities
  const commonAmenitiesList = [
    "Individual Climate Control AC",
    "Central AC with Ambient Temperature Control",
    "Complimentary Himalayan Mineral Water",
    "Electric Kettle with Premium Tea & Coffee Bar",
    "Free High-speed Wi-Fi (150 Mbps)",
    "Tata Play HD Smart TV",
    "Forest Essentials Ayurvedic Toiletries Set",
    "Kama Ayurveda luxury wellness hamper",
    "Private Balcony with scenic views",
    "Complimentary multi-cuisine buffet breakfast",
    "Walk-in Italian Rain Shower",
    "24/7 Hot Water Geyser",
    "Dedicated 24/7 Personal Butler On-Call",
    "Private Jacuzzi Shower",
  ];

  const handleAddAmenity = (e: FormEvent) => {
    e.preventDefault();
    if (customAmenity.trim() && !addAmenities.includes(customAmenity.trim())) {
      setAddAmenities([...addAmenities, customAmenity.trim()]);
      setCustomAmenity("");
    }
  };

  const removeAmenity = (indexToRemove: number) => {
    setAddAmenities(addAmenities.filter((_, idx) => idx !== indexToRemove));
  };

  const toggleAmenityCheckbox = (amenName: string) => {
    if (addAmenities.includes(amenName)) {
      setAddAmenities(addAmenities.filter(item => item !== amenName));
    } else {
      setAddAmenities([...addAmenities, amenName]);
    }
  };

  const handleCreateRoom = async (e: FormEvent) => {
    e.preventDefault();
    setAddRoomSuccessMsg(null);
    setAddRoomErrorMsg(null);
    setIsAddingRoom(true);

    const payload = {
      roomNo: addRoomNo,
      category: addCategory,
      basePrice: addBasePrice,
      capacity: addCapacity,
      amenities: addAmenities
    };

    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setAddRoomSuccessMsg(`Room ${data.roomNo} (${data.category}) successfully registered in the inventory!`);
        
        // Reset parts of form
        setAddRoomNo("");
        setAddBasePrice("");
        setAddCapacity("2");
        setAddAmenities([
          "Individual Climate Control AC", 
          "Complimentary Himalayan Mineral Water",
          "Free High-speed Wi-Fi (150 Mbps)"
        ]);
        
        // Refresh our rooms listing
        await loadRooms();
      } else {
        const errData = await res.json();
        setAddRoomErrorMsg(errData.error || "Failed to register new room.");
      }
    } catch (err) {
      setAddRoomErrorMsg("Network error trying to connect to the database server.");
    } finally {
      setIsAddingRoom(false);
    }
  };

  // Dynamic Stay Calculation
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = d2.getTime() - d1.getTime();
    if (isNaN(diff) || diff <= 0) return 1;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };
  
  const calculateTotal = (room: Room) => {
    const nights = calculateNights();
    let total = room.basePrice * nights;
    if (room.category === "Deluxe" && nights >= 4) {
      total *= 0.95; // 5% discount
    } else if (room.category === "Suite") {
      total += 1500.0; // One-time concierge/cleaning fee
    }
    return total;
  };

  // API Callers
  const loadRooms = async () => {
    try {
      const res = await fetch("/api/rooms");
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Error loading rooms:", err);
    }
  };

  const loadBookings = async () => {
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Error loading bookings:", err);
    }
  };

  // Camera operation routines
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      // Tiny delay to ensure React mounts the <video> element before requesting stream
      setTimeout(async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 },
            audio: false
          });
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            // Prevent crashes in certain strict browsers by catching play exceptions
            videoRef.current.play().catch(e => console.log("Video playback play interrupted:", e));
          }
        } catch (innerErr: any) {
          console.error("Webcam media stream init failed:", innerErr);
          setCameraError("Could not access camera. Please confirm camera permissions are granted.");
          setIsCameraActive(false);
        }
      }, 100);
    } catch (err: any) {
      console.error("Webcam setup error:", err);
      setCameraError("System device block occurred trying to initialize webcam feed.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, 640, 480);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setCapturedPhoto(dataUrl);
          stopCamera();
        }
      } catch (err) {
        console.error("Error capturing canvas image:", err);
        setCameraError("Failed to freeze-frame captured snapshot.");
      }
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  // Run on Mount & cleanup camera on destroy
  useEffect(() => {
    loadRooms();
    loadBookings();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Handle Booking submission
  const handleBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;

    setErrorStatus(null);

    // Enforce photo capture for identity security audit verification
    if (!capturedPhoto) {
      setErrorStatus("A guest security photograph is required. Please capture a live camera snapshot below to authorize this payment & reservation.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      guestName,
      guestEmail,
      roomNo: selectedRoom.roomNo,
      checkIn,
      checkOut,
      cardNumber,
      guestPhoto: capturedPhoto
    };

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessBooking(data);
        
        // Reset inputs
        setGuestName("");
        setGuestEmail("");
        setCardNumber("");
        setCvv("");
        setSelectedRoom(null);
        setCapturedPhoto(null);
        
        // Refresh systems
        await loadRooms();
        await loadBookings();
      } else {
        const errData = await res.json();
        setErrorStatus(errData.error || "Failed to finalize reservation.");
      }
    } catch (err) {
      setErrorStatus("Network error connecting to payment gateway.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Cancellation
  const handleCancel = async (id: string) => {
    setErrorStatus(null);
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservationId: id })
      });

      if (res.ok) {
        // Refresh local listings
        await loadRooms();
        await loadBookings();
      } else {
        const errData = await res.json();
        setErrorStatus(errData.error || "Failed to cancel transaction.");
      }
    } catch (err) {
      setErrorStatus("Connection timeout or server failure.");
    }
  };

  // Custom categories for searching
  const categories = ["All", "Standard", "Deluxe", "Suite"];
  
  // Filter rooms
  const filteredRooms = rooms.filter(r => 
    filterCategory === "All" ? true : r.category === filterCategory
  );

  return (
    <div className="min-h-screen bg-[#F5F5F0] font-sans text-[#2C2C24] flex flex-col antialiased">
      {/* Upper Navigation / Brand Header */}
      <header className="bg-[#5A5A40] text-[#F5F5F0] sticky top-0 z-40 px-6 py-4 shadow-sm border-b border-[#4A4A34]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F5F5F0] flex items-center justify-center text-[#5A5A40] shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-serif tracking-tight font-bold flex items-center gap-2">
                Comfort Stay <span className="text-xs bg-[#F5F5F0]/20 text-[#F5F5F0] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-widest border border-[#F5F5F0]/30 font-mono">Hotel System</span>
              </h1>
            </div>
          </div>
          
          {/* Connection Status & Refresh Controls */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => { loadRooms(); loadBookings(); }}
              className="px-4 py-2 bg-[#4E4E37] hover:bg-[#41412E] hover:text-white border border-[#41412E]/45 text-xs text-[#EAEADF] font-semibold rounded-xl tracking-wide flex items-center gap-2 transition-all active:scale-95"
              title="Refresh All States"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Listings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col gap-8">
        
        {/* Dynamic Hotel Client */}
        <section className="flex flex-col gap-6">
          
          {/* Main User Workflow Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#DCDCC6] pb-3 gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => { setActiveTab("book"); setSelectedRoom(null); }}
                className={`py-2.5 px-5 text-sm font-sans font-medium rounded-full transition-all flex items-center gap-2 ${
                  activeTab === "book"
                    ? "bg-[#5A5A40] text-white shadow-xs font-semibold"
                    : "text-[#5A5A40] hover:bg-[#E5E5D5]/40 hover:text-[#41412E]"
                }`}
              >
                <Search className="w-4 h-4" />
                Find & Book Rooms
              </button>
              <button
                onClick={() => { setActiveTab("manage"); setErrorStatus(null); }}
                className={`py-2.5 px-5 text-sm font-sans font-medium rounded-full transition-all flex items-center gap-2 ${
                  activeTab === "manage"
                    ? "bg-[#5A5A40] text-white shadow-xs font-semibold"
                    : "text-[#5A5A40] hover:bg-[#E5E5D5]/40 hover:text-[#41412E]"
                }`}
              >
                <History className="w-4 h-4" />
                Manage Bookings
                {bookings.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold leading-none bg-[#EAEADF] text-[#5A5A40] rounded-full">
                    {bookings.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => { setActiveTab("admin"); setAddRoomSuccessMsg(null); setAddRoomErrorMsg(null); }}
                className={`py-2.5 px-5 text-sm font-sans font-medium rounded-full transition-all flex items-center gap-2 ${
                  activeTab === "admin"
                    ? "bg-[#5A5A40] text-white shadow-xs font-semibold"
                    : "text-[#5A5A40] hover:bg-[#E5E5D5]/40 hover:text-[#41412E]"
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                Configure Rooms
              </button>
            </div>
            
            {/* Category quick-filter inside search tab */}
            {activeTab === "book" && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#7A7A60] font-medium hidden sm:inline">Category:</span>
                <div className="flex bg-white/50 border border-[#DCDCC6] p-1 rounded-full">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                        filterCategory === cat
                          ? "bg-[#5A5A40] text-white shadow-xs"
                          : "text-[#7A7A60] hover:text-[#4E4E37]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Interface content dynamically toggling */}
          <AnimatePresence mode="wait">
            {activeTab === "book" ? (
              <motion.div
                key="tab-search-book"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-6"
              >
                {/* Rooms Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredRooms.map((room) => {
                    const priceTypeSuffix = room.category === "Suite" ? "+ ₹1500 Fee" : "";
                    const roomCategoryColor = 
                      room.category === "Standard" ? "bg-[#ECECD8] text-[#5A5A40] border-[#DCDCC6]" :
                      room.category === "Deluxe" ? "bg-[#DFDFCE] text-[#5A5A40] border-[#DCDCC6]" :
                      "bg-[#5A5A40] text-white border-[#5A5A40]";

                    return (
                      <div 
                        key={room.roomNo} 
                        className={`bg-white rounded-[24px] border-2 p-5 flex flex-col justify-between transition-all relative ${
                          selectedRoom?.roomNo === room.roomNo
                            ? "border-[#5A5A40] ring-2 ring-[#5A5A40]/10 shadow-md"
                            : !room.isAvailable
                            ? "border-[#DCDCC6]/40 opacity-70 grayscale-25"
                            : "border-[#DCDCC6] hover:border-[#7A7A60] hover:shadow-sm"
                        }`}
                      >
                        {/* Corner Category Tag */}
                        <div className="flex items-center justify-between mb-4">
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${roomCategoryColor}`}>
                            {room.category}
                          </span>
                          
                          <span className={`text-[10px] tracking-wider font-semibold px-2.5 py-0.5 rounded-full ${
                            room.isAvailable 
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
                              : "bg-amber-50 text-amber-800 border border-amber-250"
                          }`}>
                            {room.isAvailable ? "AVAILABLE" : "OCCUPIED"}
                          </span>
                        </div>

                        {/* Middle Info */}
                        <div className="mb-5">
                          <h3 className="text-xl font-serif font-bold text-[#2C2C24] tracking-tight">Room {room.roomNo}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-[#7A7A60] mt-1.5 font-medium">
                            <Users className="w-4 h-4 text-[#7A7A60]/80" />
                            <span>Up to {room.capacity} Guests Space</span>
                          </div>

                          {/* Amenity Pills */}
                          <div className="flex flex-wrap gap-1.5 mt-3.5">
                            {room.amenities.slice(0, 3).map((amenit, id) => (
                              <span key={id} className="text-[10px] bg-[#EAEADF]/70 text-[#5A5A40] px-2 py-0.5 rounded-full font-medium border border-[#DCDCC6]/40">
                                {amenit}
                              </span>
                            ))}
                            {room.amenities.length > 3 && (
                              <span className="text-[10px] bg-[#EAEADF]/70 text-[#5A5A40] px-2 py-0.5 rounded-full font-semibold border border-[#DCDCC6]/40">
                                +{room.amenities.length - 3}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Bottom price and book mechanism */}
                        <div className="flex items-center justify-between pt-4 border-t border-[#DCDCC6]/40 mt-auto">
                          <div>
                            <span className="text-2xs font-bold uppercase tracking-wider text-[#7A7A60]">Rate / Night</span>
                            <p className="text-xl font-serif font-bold text-[#2C2C24]">₹{room.basePrice.toFixed(0)} <span className="text-[10px] font-sans font-normal text-[#7A7A60]">{priceTypeSuffix}</span></p>
                          </div>

                          {room.isAvailable ? (
                            <button
                              onClick={() => {
                                setSelectedRoom(room);
                                setErrorStatus(null);
                                setSuccessBooking(null);
                              }}
                              className={`text-xs px-4 py-2 font-bold rounded-full transition-all ${
                                selectedRoom?.roomNo === room.roomNo
                                  ? "bg-[#2C2C24] text-white"
                                  : "bg-[#5A5A40] text-white hover:bg-[#4E4E37] shadow-xs active:scale-95"
                              }`}
                            >
                              {selectedRoom?.roomNo === room.roomNo ? "Selected" : "Select Room"}
                            </button>
                          ) : (
                            <button 
                              disabled 
                              className="text-xs bg-[#E5E5D5]/55 text-[#7A7A60] px-4 py-2 font-bold rounded-full cursor-not-allowed border border-[#DCDCC6]/50"
                            >
                              Unavailable
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Form Selection drawer / reservation config block */}
                {selectedRoom && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#EAEADF] border-2 border-[#5A5A40] rounded-[24px] p-6 shadow-sm flex flex-col gap-6 mt-4"
                  >
                    {/* Selected Banner */}
                    <div className="flex items-start justify-between border-b border-[#DCDCC6] pb-4">
                      <div>
                        <span className="text-[10px] font-bold text-[#5A5A40] uppercase tracking-widest block font-mono">SECURE RESERVATION</span>
                        <h4 className="text-lg font-serif font-bold text-[#2C2C24] mt-1">Booking Confirmation & Bill Simulation</h4>
                        <p className="text-xs text-[#7A7A60] mt-1">Selected Unit: <strong className="text-[#2C2C24]">Room {selectedRoom.roomNo}</strong> — {selectedRoom.category} Tier</p>
                      </div>
                      <button 
                        onClick={() => setSelectedRoom(null)}
                        className="p-2 text-[#7A7A60] hover:text-[#2C2C24] hover:bg-[#DCDCC6] rounded-full transition-all"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Pricing Math overview panel */}
                    <div className="bg-white border border-[#DCDCC6] p-4 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-[#7A7A60] uppercase tracking-wider block font-mono">CALCULATION MODEL</span>
                        <p className="text-sm font-semibold text-[#2C2C24] mt-1.5">{calculateNights()} Nights Booked</p>
                        <p className="text-xs text-[#7A7A60] mt-0.5">₹{selectedRoom.basePrice} base per night</p>
                      </div>
                      <div className="sm:text-right flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-[#7A7A60] uppercase tracking-wider block font-mono font-bold">TOTAL AMOUNT (INR)</span>
                        <p className="text-2xl font-serif font-extrabold text-[#2C2C24] mt-1">₹{calculateTotal(selectedRoom).toFixed(2)}</p>
                        {selectedRoom.category === "Deluxe" && calculateNights() >= 4 && (
                          <span className="text-2xs text-[#5A5A40] font-bold mt-1">Polymorphic 5% Volume Discount Applied!</span>
                        )}
                        {selectedRoom.category === "Suite" && (
                          <span className="text-2xs text-[#7A7A60] font-medium mt-1">Includes flat ₹1500 cleaning & custom surcharge</span>
                        )}
                      </div>
                    </div>

                    {/* Booking Form */}
                    <form onSubmit={handleBooking} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Guest Details */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#7A7A60]" />
                          Guest Full Name
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Elizabeth Bennett"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-sans"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#7A7A60]" />
                          Email Address
                        </label>
                        <input
                          required
                          type="email"
                          placeholder="elizabeth@domain.com"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-sans"
                        />
                      </div>

                      {/* Dates Selection */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#7A7A60]" />
                          Check-In Date
                        </label>
                        <input
                          required
                          type="date"
                          value={checkIn}
                          min={new Date().toISOString().split("T")[0]}
                          onChange={(e) => setCheckIn(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-mono"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#7A7A60]" />
                          Check-Out Date
                        </label>
                        <input
                          required
                          type="date"
                          value={checkOut}
                          min={checkIn || new Date().toISOString().split("T")[0]}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-mono"
                        />
                      </div>

                      {/* Simulated Card Fields */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#7A7A60]" />
                          Simulated Card Number (16 Digits)
                        </label>
                        <input
                          required
                          type="text"
                          pattern="[0-9]{16}"
                          maxLength={16}
                          placeholder="4111222233334444"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-mono"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40]">Security CVV</label>
                        <input
                          required
                          type="password"
                          pattern="[0-9]{3}"
                          maxLength={3}
                          placeholder="***"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40]/40 transition-all font-mono w-24"
                        />
                      </div>

                      {/* Security Camera Snapshot (Required check for audit assurance) */}
                      <div className="sm:col-span-2 border-t border-[#DCDCC6]/45 pt-5 mt-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider block font-mono flex items-center gap-1.5">
                            <Camera className="w-4 h-4 text-[#5A5A40]" />
                            Guest Verification Snapshot
                          </span>
                          <p className="text-[11px] text-[#7A7A60] leading-relaxed">
                            For security auditing and fraud mitigation, Comfort Stay requires a brief front-facing face snapshot of the customer before completing reservations.
                          </p>
                        </div>

                        <div className="mt-4 flex flex-col md:flex-row gap-5 items-start">
                          {/* Viewer viewport */}
                          <div className="relative w-full md:w-80 h-60 bg-neutral-900 border border-[#DCDCC6] rounded-2xl overflow-hidden flex items-center justify-center shadow-inner">
                            {/* Live video Stream */}
                            {isCameraActive && !capturedPhoto && (
                              <video
                                ref={videoRef}
                                aria-label="Live guest camera preview"
                                className="w-full h-full object-cover transform -scale-x-100"
                                playsInline
                                muted
                              />
                            )}

                            {/* Freeze-frame snapshot */}
                            {capturedPhoto && (
                              <img
                                src={capturedPhoto}
                                alt="Captured Guest Snapshot"
                                className="w-full h-full object-cover transform -scale-x-100"
                              />
                            )}

                            {/* Camera Idle Screen */}
                            {!isCameraActive && !capturedPhoto && (
                              <div className="text-center p-4 flex flex-col items-center gap-2 text-neutral-400">
                                <CameraOff className="w-8 h-8 opacity-40 text-neutral-500" />
                                <span className="text-2xs font-semibold uppercase tracking-wider text-neutral-400">Camera Off</span>
                              </div>
                            )}

                            {/* Watermark badge on captured photo */}
                            {capturedPhoto && (
                              <div className="absolute bottom-3 left-3 bg-[#5A5A40]/90 text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-md shadow-sm font-mono flex items-center gap-1 border border-[#DCDCC6]/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Secured Check-In
                              </div>
                            )}
                          </div>

                          {/* Control actions */}
                          <div className="flex-1 flex flex-col gap-3.5">
                            {cameraError && (
                              <div className="text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs font-medium flex items-start gap-2">
                                <Info className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                                <span>{cameraError}</span>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2.5">
                              {!isCameraActive && !capturedPhoto && (
                                <button
                                  type="button"
                                  onClick={startCamera}
                                  className="bg-[#5A5A40] text-white hover:bg-[#4E4E37] text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 active:scale-97 shadow-2xs cursor-pointer"
                                >
                                  <Camera className="w-4 h-4" />
                                  Activate Security Camera
                                </button>
                              )}

                              {isCameraActive && !capturedPhoto && (
                                <button
                                  type="button"
                                  onClick={capturePhoto}
                                  className="bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 active:scale-97 shadow-2xs cursor-pointer"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  Capture Snapshot
                                </button>
                              )}

                              {isCameraActive && (
                                <button
                                  type="button"
                                  onClick={stopCamera}
                                  className="bg-[#EAEADF] text-[#5A5A40] hover:bg-[#DFDFCE] text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 active:scale-97 border border-[#DCDCC6] cursor-pointer"
                                >
                                  <CameraOff className="w-4 h-4" />
                                  Close Feed
                                </button>
                              )}

                              {capturedPhoto && (
                                <button
                                  type="button"
                                  onClick={retakePhoto}
                                  className="bg-[#EAEADF] text-[#5A5A40] hover:bg-[#DFDFCE] text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 active:scale-97 border border-[#DCDCC6] cursor-pointer"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                  Retake / Discard Photo
                                </button>
                              )}
                            </div>

                            <div className="text-2xs text-[#7A7A60] leading-relaxed max-w-sm mt-1">
                              <ul className="list-disc list-inside space-y-1">
                                <li>Webcam stream is encrypted and captured locally via canvas.</li>
                                <li>Clicking a photo is required before standard payment can finalize.</li>
                                <li>The image is persisted on database servers for billing validation.</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Error State display */}
                      {errorStatus && (
                        <div className="sm:col-span-2 text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3 px-4 text-xs flex items-center gap-2.5 font-sans">
                          <Info className="w-5 h-5 flex-none text-rose-600" />
                          <span>{errorStatus}</span>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="sm:col-span-2 pt-3 border-t border-[#DCDCC6] flex items-center justify-end gap-3.5 mt-2">
                        <button
                          type="button"
                          onClick={() => setSelectedRoom(null)}
                          className="text-xs font-semibold px-5 py-2.5 rounded-full border border-[#7A7A60] text-[#5A5A40] hover:bg-[#DFDFCE] hover:text-[#2C2C24] transition-all"
                        >
                          Cancel selection
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="text-xs font-extrabold px-6 py-2.5 rounded-full bg-[#5A5A40] text-white hover:bg-[#4E4E37] hover:shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                        >
                          {isSubmitting ? "Processing Reservation..." : `Pay ₹${calculateTotal(selectedRoom).toFixed(2)} & Lock Room`}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* Success Booking Stamp Receipt Alert Card */}
                {successBooking && (
                  <motion.div
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-[#5A5A40] text-[#F5F5F0] rounded-[24px] p-6 shadow-md flex flex-col gap-5 mt-2 border border-[#4A4A34]"
                  >
                    <div className="flex items-center gap-3 text-white border-b border-[#EAEADF]/20 pb-3">
                      <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-emerald-300">
                        <CheckCircle2 className="w-5 h-5 flex-none animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold tracking-widest uppercase font-mono text-emerald-300">RESERVATION CONFIRMED</h4>
                        <p className="text-xs text-[#EAEADF]/75 mt-0.5">Your room has been successfully locked and reserved</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 font-mono text-xs text-[#EAEADF]/90 bg-[#4E4E37] p-4.5 rounded-xl border border-[#41412E]">
                      <div className="flex justify-between border-b border-[#5A5A40]/40 pb-1.5"><span className="opacity-80">RESERVATION ID:</span> <span className="text-white font-bold">{successBooking.reservationId}</span></div>
                      <div className="flex justify-between border-b border-[#5A5A40]/40 pb-1.5"><span className="opacity-80">GUEST NAME:</span> <span className="text-white">{successBooking.guestName}</span></div>
                      <div className="flex justify-between border-b border-[#5A5A40]/40 pb-1.5"><span className="opacity-80">EMAIL:</span> <span className="text-white">{successBooking.guestEmail}</span></div>
                      <div className="flex justify-between border-b border-[#5A5A40]/40 pb-1.5"><span className="opacity-80">ASSIGNED ROOM:</span> <span className="text-white font-bold">Room {successBooking.roomNo} ({successBooking.roomCategory})</span></div>
                      <div className="flex justify-between border-b border-[#5A5A40]/40 pb-1.5"><span className="opacity-80">DURATION OF STAY:</span> <span className="text-white">{successBooking.checkIn} to {successBooking.checkOut}</span></div>
                      <div className="flex justify-between text-base pt-1 font-semibold text-emerald-300"><span className="font-serif">TOTAL PAID:</span> <span className="font-black">₹{successBooking.totalAmount.toFixed(2)}</span></div>
                      <div className="text-[10px] text-[#EAEADF]/70 mt-3 pt-3 border-t border-[#5A5A40]/55 bg-[#5A5A40]/30 p-2.5 rounded text-center leading-relaxed">
                        * A copy of this receipt has been dispatched to your email address. Please present this card at check-in.
                      </div>
                    </div>

                    <button
                      onClick={() => setSuccessBooking(null)}
                      className="bg-white text-[#5A5A40] hover:bg-[#EAEADF] text-xs font-bold tracking-widest uppercase transition-all py-3 rounded-full"
                    >
                      Back to Search & Book
                    </button>
                  </motion.div>
                )}
              </motion.div>
            ) : activeTab === "manage" ? (
              <motion.div
                key="tab-manage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-4"
              >
                {/* Bookings table */}
                <div className="bg-white rounded-[24px] border border-[#DCDCC6] shadow-sm overflow-hidden">
                  <div className="px-6 py-4.5 border-b border-[#DCDCC6] bg-[#EAEADF]/40 flex justify-between items-center">
                    <div>
                      <h4 className="text-base font-serif font-bold text-[#2C2C24]">Active Hotel Reservations</h4>
                      <p className="text-[10px] uppercase tracking-wider text-[#7A7A60] mt-0.5">Manage your active bookings and stay schedules</p>
                    </div>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center justify-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-[#EAEADF]/60 flex items-center justify-center text-[#5A5A40]">
                        <FolderLock className="w-6 h-6" />
                      </div>
                      <div>
                        <h5 className="text-base font-medium font-serif text-[#2C2C24]">No Reservations Found</h5>
                        <p className="text-xs text-[#7A7A60] max-w-sm mx-auto mt-1">You do not have any active reservations recorded. Explore and book rooms in the Book Room tab.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#EAEADF]/20 border-b border-[#DCDCC6] text-[#7A7A60] font-sans">
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">ID</th>
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Guest Info</th>
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Room / Tier</th>
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Schedule Timeline</th>
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Amt Settled</th>
                            <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCDCC6]/40 font-sans">
                          {bookings.map((booking) => (
                            <tr key={booking.reservationId} className="hover:bg-[#EAEADF]/10">
                              <td className="px-5 py-4 font-mono font-bold text-[#5A5A40]">{booking.reservationId}</td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3.5">
                                  {booking.photoUrl ? (
                                    <div className="relative group flex-shrink-0">
                                      <img
                                        src={booking.photoUrl}
                                        alt="Guest ID Check-In Verification"
                                        referrerPolicy="no-referrer"
                                        className="w-11 h-11 rounded-xl object-cover border border-[#DCDCC6] shadow-3xs cursor-zoom-in transition-transform duration-250 group-hover:scale-105"
                                        onClick={() => setSelectedGuestPhoto(booking.photoUrl ?? null)}
                                        title="Click to view secure photo ID"
                                      />
                                      <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full border border-white shadow-3xs" title="Identity Verified">
                                        <CheckCircle2 className="w-2.5 h-2.5" />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="w-11 h-11 rounded-xl bg-[#EAEADF]/60 border border-[#DCDCC6] flex items-center justify-center text-[#5A5A40] font-serif font-extrabold text-xs select-none flex-shrink-0">
                                      {booking.guestName.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-bold text-[#2C2C24]">{booking.guestName}</p>
                                    <p className="text-[10px] text-[#7A7A60]/90 font-mono mt-0.5">{booking.guestEmail}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                <span className="font-bold text-[#2C2C24]">Room {booking.roomNo}</span>
                                <span className="block text-[10px] text-[#5A5A40] bg-[#EAEADF]/60 font-semibold px-1.5 py-0.5 rounded mt-1 max-w-max border border-[#DCDCC6]/30">{booking.roomCategory}</span>
                              </td>
                              <td className="px-5 py-4 whitespace-nowrap">
                                <p className="font-mono text-[#2C2C24]">{booking.checkIn}</p>
                                <p className="font-mono text-[10px] text-[#7A7A60] mt-0.5">to {booking.checkOut}</p>
                              </td>
                              <td className="px-5 py-4">
                                <p className="font-bold text-[#2C2C24] font-mono">₹{booking.totalAmount.toFixed(2)}</p>
                                <p className="text-[10px] text-emerald-800 font-mono mt-0.5">
                                  <span>Visa *{booking.maskedCardNumber.slice(-4)}</span>
                                </p>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button
                                  onClick={() => handleCancel(booking.reservationId)}
                                  className="p-1.5 px-3 text-[10px] font-bold text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-750 border border-rose-200 rounded-full transition-all inline-flex items-center gap-1 active:scale-95 shadow-2xs cursor-pointer"
                                  title="Cancel Transaction File"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Cancel Room
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Download Ledger & Reports Panel */}
                <div className="bg-white rounded-[24px] border border-[#DCDCC6] p-6 shadow-sm flex flex-col gap-5">
                  <div>
                    <h4 className="text-base font-serif font-bold text-[#2C2C24]">Download Booking Ledger & Reports</h4>
                    <p className="text-xs text-[#7A7A60] mt-0.5">Generate and download standard CSV logs for reporting and accounting purposes.</p>
                  </div>

                  {exportError && (
                    <div className="text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3 px-4 text-xs font-medium flex items-center gap-2.5">
                      <Info className="w-5 h-5 flex-none text-rose-600" />
                      <span>{exportError}</span>
                    </div>
                  )}

                  {exportSuccess && (
                    <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 px-4 text-xs font-medium flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 flex-none text-emerald-600" />
                      <span>{exportSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-sans">
                    {/* Option 1: Any Specific Date Occupancy Report */}
                    <div className="border border-[#DCDCC6]/65 rounded-2xl p-4.5 flex flex-col justify-between gap-4 bg-[#F5F5F0]/20 hover:border-[#5A5A40]/40 transition-all">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-[#5A5A40] inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          Specific Date Report
                        </span>
                        <p className="text-[11px] text-[#7A7A60] leading-relaxed">
                          Export bookings active on any chosen day (inclusive of check-in and check-out span).
                        </p>
                      </div>

                      <div className="flex flex-col gap-2.5 mt-1">
                        <input
                          type="date"
                          value={reportDate}
                          onChange={(e) => setReportDate(e.target.value)}
                          className="w-full px-3 py-2 border border-[#DCDCC6] bg-white rounded-xl text-xs text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all font-mono"
                        />
                        <button
                          type="button"
                          onClick={downloadBookingsByDate}
                          className="w-full bg-[#5A5A40] text-white hover:bg-[#4E4E37] text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-97 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Date CSV
                        </button>
                      </div>
                    </div>

                    {/* Option 2: Monthly Revenue & Check-In Report */}
                    <div className="border border-[#DCDCC6]/65 rounded-2xl p-4.5 flex flex-col justify-between gap-4 bg-[#F5F5F0]/20 hover:border-[#5A5A40]/40 transition-all">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-[#5A5A40] inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          Monthly Batch Report
                        </span>
                        <p className="text-[11px] text-[#7A7A60] leading-relaxed">
                          Export bookings starting or finishing during the specified month coordinates.
                        </p>
                      </div>

                      <div className="flex flex-col gap-2.5 mt-1">
                        <input
                          type="month"
                          value={reportMonth}
                          onChange={(e) => setReportMonth(e.target.value)}
                          className="w-full px-3 py-2 border border-[#DCDCC6] bg-white rounded-xl text-xs text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all font-mono"
                        />
                        <button
                          type="button"
                          onClick={downloadBookingsByMonth}
                          className="w-full bg-[#5A5A40] text-white hover:bg-[#4E4E37] text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-97 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Monthly CSV
                        </button>
                      </div>
                    </div>

                    {/* Option 3: Download All-Time Register Log */}
                    <div className="border border-[#DCDCC6]/65 rounded-2xl p-4.5 flex flex-col justify-between gap-4 bg-[#F5F5F0]/20 hover:border-[#5A5A40]/40 transition-all">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-[#5A5A40] inline-flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" />
                          Complete Ledger Log
                        </span>
                        <p className="text-[11px] text-[#7A7A60] leading-relaxed">
                          Export the entire collection of active reservations saved in the property directory database.
                        </p>
                      </div>

                      <div className="flex flex-col gap-2.5 mt-1 md:pt-8">
                        <button
                          type="button"
                          onClick={downloadAllBookings}
                          className="w-full bg-[#5A5A40]/95 text-white hover:bg-[#4E4E37] text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-97 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Download All Ledger CSV
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="tab-admin"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-6"
              >
                {/* Add New Room Form */}
                <div className="bg-white rounded-[24px] border border-[#DCDCC6] p-6 shadow-sm flex flex-col gap-5">
                  <div>
                    <h4 className="text-lg font-serif font-bold text-[#2C2C24]">Register New Room Entry</h4>
                    <p className="text-xs text-[#7A7A60] mt-0.5">Introduce a new customized living unit into the Comfort Stay hotel database.</p>
                  </div>

                  <form onSubmit={handleCreateRoom} className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Room Number */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40]">Room Number</label>
                        <input
                          required
                          type="number"
                          placeholder="401"
                          min="1"
                          value={addRoomNo}
                          onChange={(e) => setAddRoomNo(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all font-mono"
                        />
                      </div>

                      {/* Category */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40]">Room Category</label>
                        <select
                          value={addCategory}
                          onChange={(e) => setAddCategory(e.target.value as any)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all"
                        >
                          <option value="Standard">Standard</option>
                          <option value="Deluxe">Deluxe</option>
                          <option value="Suite">Suite</option>
                        </select>
                      </div>

                      {/* Base Price */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40]">Base Rate per Night (INR)</label>
                        <input
                          required
                          type="number"
                          placeholder="5000"
                          min="0"
                          value={addBasePrice}
                          onChange={(e) => setAddBasePrice(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all font-mono"
                        />
                      </div>

                      {/* Guest Capacity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#5A5A40]">Max Capacity (Guests)</label>
                        <input
                          required
                          type="number"
                          placeholder="2"
                          min="1"
                          max="10"
                          value={addCapacity}
                          onChange={(e) => setAddCapacity(e.target.value)}
                          className="px-4 py-2.5 border border-[#DCDCC6] bg-white rounded-xl text-sm text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all font-mono"
                        />
                      </div>
                    </div>

                    {/* Room Specifications / Amenities */}
                    <div className="border-t border-[#DCDCC6]/40 pt-4 mt-1 flex flex-col gap-3">
                      <div>
                        <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider block font-mono">Room Specifications & Amenities</span>
                        <p className="text-2xs text-[#7A7A60] mt-0.5">Select high-quality standard amenities or add custom specifications below.</p>
                      </div>

                      {/* Checkbox selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 bg-[#F5F5F0]/50 p-4 rounded-xl border border-[#DCDCC6]/60">
                        {commonAmenitiesList.map((amenName) => {
                          const isChecked = addAmenities.includes(amenName);
                          return (
                            <label key={amenName} className="flex items-start gap-2.5 text-xs text-[#2C2C24] font-medium cursor-pointer select-none py-1 hover:text-[#5A5A40]">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleAmenityCheckbox(amenName)}
                                className="mt-0.5 h-3.5 w-3.5 rounded border-[#DCDCC6] text-[#5A5A40] focus:ring-[#5A5A40]"
                              />
                              <span>{amenName}</span>
                            </label>
                          );
                        })}
                      </div>

                      {/* Custom Amenity Adding */}
                      <div className="flex flex-col gap-1.5 mt-2">
                        <label className="text-xs font-bold text-[#5A5A40]">Add Custom Specification/Amenity</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. In-room PlayStation 5 Console"
                            value={customAmenity}
                            onChange={(e) => setCustomAmenity(e.target.value)}
                            className="flex-1 px-4 py-2 border border-[#DCDCC6] bg-white rounded-xl text-xs text-[#2C2C24] focus:outline-none focus:border-[#5A5A40] transition-all"
                          />
                          <button
                            type="button"
                            onClick={handleAddAmenity}
                            className="bg-[#5A5A40] hover:bg-[#4E4E37] text-white text-xs px-4 rounded-xl font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Tag
                          </button>
                        </div>
                      </div>

                      {/* Active Tag Pills selected */}
                      {addAmenities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {addAmenities.map((item, idx) => (
                            <span 
                              key={idx}
                              className="inline-flex items-center gap-1 text-[10px] bg-[#EAEADF] text-[#5A5A40] px-2.5 py-1 rounded-full font-semibold border border-[#DCDCC6] shadow-3xs"
                            >
                              <span>{item}</span>
                              <button
                                type="button"
                                onClick={() => removeAmenity(idx)}
                                className="p-0.5 text-[#7A7A60] hover:text-rose-700 hover:bg-rose-50 rounded-full transition-colors ml-0.5"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Messages Feedback Alerts */}
                    {addRoomSuccessMsg && (
                      <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 px-4 text-xs font-medium flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 flex-none text-emerald-600" />
                        <span>{addRoomSuccessMsg}</span>
                      </div>
                    )}

                    {addRoomErrorMsg && (
                      <div className="text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3 px-4 text-xs font-medium flex items-center gap-2.5">
                        <Info className="w-5 h-5 flex-none text-rose-600" />
                        <span>{addRoomErrorMsg}</span>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex items-center justify-end pt-3 border-t border-[#DCDCC6]/40">
                      <button
                        type="submit"
                        disabled={isAddingRoom}
                        className="bg-[#5A5A40] text-white hover:bg-[#4E4E37] font-extrabold text-xs px-6 py-2.5 rounded-full transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                      >
                        {isAddingRoom ? "Registering Room..." : "Register Room to Comfort database"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Rooms Inventory Grid Overview */}
                <div className="bg-white rounded-[24px] border border-[#DCDCC6] shadow-sm overflow-hidden flex flex-col">
                  <div className="px-6 py-4.5 border-b border-[#DCDCC6] bg-[#EAEADF]/40 flex justify-between items-center">
                    <div>
                      <h4 className="text-base font-serif font-bold text-[#2C2C24]">Registered Rooms Inventory</h4>
                      <p className="text-[10px] uppercase tracking-wider text-[#7A7A60] mt-0.5">Dynamic directory status of hotel rooms</p>
                    </div>
                    <span className="text-xs bg-white border border-[#DCDCC6] px-2.5 py-1 rounded-full font-mono text-[#5A5A40] font-bold">
                      {rooms.length} Active System Rooms
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#EAEADF]/20 border-b border-[#DCDCC6] text-[#7A7A60] font-sans">
                          <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Room #</th>
                          <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Category</th>
                          <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Capacity</th>
                          <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs">Premium Specifications & Amenities</th>
                          <th className="px-5 py-3.5 font-bold uppercase tracking-wider text-2xs text-right">Base Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCDCC6]/40 font-sans">
                        {rooms.map((room) => (
                          <tr key={room.roomNo} className="hover:bg-[#EAEADF]/10">
                            <td className="px-5 py-4 font-mono font-bold text-[#5A5A40]">Room {room.roomNo}</td>
                            <td className="px-5 py-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                room.category === "Standard" ? "bg-[#ECECD8] text-[#5A5A40] border-[#DCDCC6]" :
                                room.category === "Deluxe" ? "bg-[#DFDFCE] text-[#5A5A40] border-[#DCDCC6]" :
                                "bg-[#5A5A40] text-white border-[#5A5A40]"
                              }`}>
                                {room.category}
                              </span>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap text-[#2C2C24] font-medium">{room.capacity} Guests Space</td>
                            <td className="px-5 py-4 max-w-xs">
                              <div className="flex flex-wrap gap-1">
                                {room.amenities.map((amen, index) => (
                                  <span key={index} className="text-[9px] bg-[#F5F5F0] text-[#7A7A60] px-1.5 py-0.5 rounded border border-[#DCDCC6]/45 select-none hover:bg-[#EAEADF]/30">
                                    {amen}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-right font-mono font-bold text-[#2C2C24] text-sm">
                              ₹{room.basePrice.toFixed(0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Humble Elegant Footer bar */}
      <footer className="mt-auto bg-[#EAEADF] border-t border-[#DCDCC6] py-6 px-6 text-center">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A7A60] font-medium font-sans gap-3">
          <p>© 2026 Comfort Stay Residence. All rights reserved.</p>
          <p className="text-xs text-[#7A7A60] font-medium font-sans">Elegant & Secure Guest Reservation Portal</p>
        </div>
      </footer>

      {/* Expanded Security Photo Zoom Modal */}
      <AnimatePresence>
        {selectedGuestPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedGuestPhoto(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 12 }}
              transition={{ type: "spring", damping: 25, stiffness: 380 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border border-[#DCDCC6] p-5 shadow-2xl max-w-md w-full flex flex-col gap-4 overflow-hidden relative"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold font-mono text-[#5A5A40] uppercase tracking-wider">Identity Audit Verification</h4>
                  <p className="text-[10px] text-[#7A7A60] mt-0.5">Physical camera verification snapshot stored in the database</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGuestPhoto(null)}
                  className="bg-[#F5F5F0] hover:bg-[#EAEADF] text-[#5A5A40] p-1.5 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full aspect-[4/3] rounded-2xl bg-black overflow-hidden border border-[#DCDCC6] shadow-sm">
                <img
                  src={selectedGuestPhoto}
                  alt="Verified Security Snapshot"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transform -scale-x-100"
                />
                <div className="absolute top-3 left-3 bg-[#5A5A40] text-white text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-md shadow-sm font-mono flex items-center gap-1 border border-[#DCDCC6]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  DATABASE SECURED MATCH
                </div>
              </div>

              <div className="text-[10px] text-[#7A7A60] leading-relaxed bg-[#F5F5F0] p-3.5 rounded-xl border border-[#DCDCC6]/50">
                <p className="font-semibold text-[#5A5A40] mb-0.5">Hotel Security Regulations Log:</p>
                This physical photograph was clicked by the guest on booking checkout and is serialized to flat-file storage indexed against the transaction record matching the credit card submission hash.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
