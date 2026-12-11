// ============================================================
// KAIZY INTERACTIVE WORKFLOW STORE
// Powers end-to-end Owner <-> Worker booking, quoting, OTP,
// payment, and review workflows with localStorage persistence
// (works seamlessly both online and offline).
// ============================================================

export type WorkflowStatus =
  | "searching"
  | "accepted"
  | "en_route"
  | "arrived"
  | "quote_sent"
  | "quote_approved"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface WorkflowBooking {
  id: string;
  trade: string;
  tradeIcon: string;
  problem: string;
  description?: string;
  images?: string[];
  mode: "sos" | "scheduled";
  scheduledSlot?: string;
  address: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  status: WorkflowStatus;
  workerId: string;
  workerName: string;
  workerPhone?: string;
  workerRating: number;
  workerVerified: boolean;
  hirerName: string;
  hirerPhone?: string;
  distanceKm?: number;
  etaMins?: number;
  visitCharge: number;
  labourCharge: number;
  partsCost: number;
  platformFee: number;
  totalAmount: number;
  netToWorker: number;
  diagnosisNote?: string;
  otp: string;
  ratingGiven?: number;
  reviewComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DirectoryWorker {
  id: string;
  name: string;
  trade: string;
  tradeLabel: string;
  tradeIcon: string;
  rating: number;
  jobsCompleted: number;
  experienceYears: number;
  startingPrice: number;
  etaLabel: string;
  verified: boolean;
  bio: string;
  skills: string[];
  availableSlots: string[];
  pricing: { service: string; min: number; max: number }[];
  recentWorks: { title: string; area: string; duration: string; price: number }[];
  reviews: { author: string; rating: number; comment: string; date: string }[];
}

export const TRADES_CATALOG = [
  {
    key: "electrician",
    icon: "⚡",
    label: "Electrician",
    problems: [
      { label: "Fan / Light Repair", min: 150, max: 300 },
      { label: "MCB / Switchboard", min: 200, max: 400 },
      { label: "Wiring Fault", min: 300, max: 700 },
      { label: "Inverter / Battery", min: 500, max: 1000 },
    ],
  },
  {
    key: "plumber",
    icon: "🔧",
    label: "Plumber",
    problems: [
      { label: "Tap / Pipe Repair", min: 150, max: 300 },
      { label: "Pipe Leak", min: 250, max: 600 },
      { label: "Drain Cleaning", min: 200, max: 500 },
      { label: "Water Motor", min: 350, max: 800 },
    ],
  },
  {
    key: "mechanic",
    icon: "🚗",
    label: "Mechanic",
    problems: [
      { label: "Bike Puncture", min: 80, max: 150 },
      { label: "Car Puncture", min: 150, max: 280 },
      { label: "Battery Jumpstart", min: 250, max: 400 },
      { label: "Engine Stall", min: 500, max: 1200 },
    ],
  },
  {
    key: "ac_repair",
    icon: "❄️",
    label: "AC Repair",
    problems: [
      { label: "AC Not Cooling", min: 350, max: 800 },
      { label: "Gas Refill", min: 700, max: 1400 },
      { label: "AC Deep Cleaning", min: 300, max: 600 },
      { label: "PCB Repair", min: 600, max: 1500 },
    ],
  },
  {
    key: "carpenter",
    icon: "🪚",
    label: "Carpenter",
    problems: [
      { label: "Door / Window Fix", min: 250, max: 600 },
      { label: "Furniture Repair", min: 300, max: 750 },
      { label: "Lock / Hinge Install", min: 180, max: 400 },
    ],
  },
  {
    key: "painter",
    icon: "🎨",
    label: "Painter",
    problems: [
      { label: "Wall Patch & Touchup", min: 400, max: 900 },
      { label: "Single Room Painting", min: 1500, max: 3500 },
      { label: "Waterproofing", min: 800, max: 2200 },
    ],
  },
  {
    key: "mason",
    icon: "⚒️",
    label: "Mason",
    problems: [
      { label: "Tile Repair", min: 350, max: 850 },
      { label: "Bathroom Grouting", min: 400, max: 900 },
      { label: "Concrete Patch", min: 500, max: 1200 },
    ],
  },
  {
    key: "locksmith",
    icon: "🔒",
    label: "Locksmith",
    problems: [
      { label: "Door Lock Unlock", min: 200, max: 450 },
      { label: "Digital Lock Setup", min: 500, max: 1200 },
      { label: "Key Duplication", min: 120, max: 300 },
    ],
  },
];

export const VERIFIED_WORKERS: DirectoryWorker[] = [
  {
    id: "wrk-raju-01",
    name: "Raju K.",
    trade: "electrician",
    tradeLabel: "Electrician",
    tradeIcon: "⚡",
    rating: 4.9,
    jobsCompleted: 318,
    experienceYears: 7,
    startingPrice: 199,
    etaLabel: "12 mins",
    verified: true,
    bio: "Licensed Class-A residential & inverter electrician. Fast fault diagnosis with 30-day workmanship warranty.",
    skills: ["MCB / Switchboard", "Fan / Light Repair", "Inverter / Battery"],
    availableSlots: ["Today 4:00 PM", "Today 6:30 PM", "Tomorrow 10:00 AM"],
    pricing: [
      { service: "MCB / Switchboard", min: 200, max: 400 },
      { service: "Fan / Light Repair", min: 150, max: 300 },
      { service: "Inverter / Battery", min: 500, max: 1000 },
    ],
    recentWorks: [
      { title: "3-Phase MCB Board Upgrade", area: "RS Puram", duration: "45 min", price: 380 },
      { title: "Luminous Inverter Wiring", area: "Saibaba Colony", duration: "1 hr", price: 650 },
    ],
    reviews: [
      { author: "Priya N.", rating: 5, comment: "Arrived in 10 mins and fixed our kitchen MCB neatly.", date: "2 days ago" },
      { author: "Aravind R.", rating: 5, comment: "Very transparent pricing, carried genuine spare breakers.", date: "1 week ago" },
    ],
  },
  {
    id: "wrk-karthik-02",
    name: "Karthik M.",
    trade: "plumber",
    tradeLabel: "Plumber",
    tradeIcon: "🔧",
    rating: 4.8,
    jobsCompleted: 214,
    experienceYears: 5,
    startingPrice: 179,
    etaLabel: "15 mins",
    verified: true,
    bio: "Specialist in concealed pipe leaks, pressure motor setups, and bathroom fittings.",
    skills: ["Pipe Leak", "Tap / Pipe Repair", "Water Motor"],
    availableSlots: ["Today 3:00 PM", "Today 5:30 PM", "Tomorrow 9:00 AM"],
    pricing: [
      { service: "Tap / Pipe Repair", min: 150, max: 300 },
      { service: "Pipe Leak", min: 250, max: 600 },
      { service: "Water Motor", min: 350, max: 800 },
    ],
    recentWorks: [
      { title: "Overhead Tank Motor Valve Fix", area: "Peelamedu", duration: "40 min", price: 420 },
      { title: "Kitchen Sink Drain Unblock", area: "Race Course", duration: "30 min", price: 250 },
    ],
    reviews: [
      { author: "Meena S.", rating: 5, comment: "Clean work, no mess left behind.", date: "3 days ago" },
      { author: "Vikram T.", rating: 4, comment: "Fixed the bathroom leak quickly.", date: "6 days ago" },
    ],
  },
  {
    id: "wrk-suresh-03",
    name: "Suresh V.",
    trade: "ac_repair",
    tradeLabel: "AC Repair",
    tradeIcon: "❄️",
    rating: 4.9,
    jobsCompleted: 402,
    experienceYears: 8,
    startingPrice: 349,
    etaLabel: "18 mins",
    verified: true,
    bio: "Split & Inverter AC technician certified for Daikin, LG, Voltas, and Samsung units.",
    skills: ["AC Not Cooling", "Gas Refill", "AC Deep Cleaning"],
    availableSlots: ["Today 5:00 PM", "Tomorrow 11:00 AM", "Tomorrow 3:00 PM"],
    pricing: [
      { service: "AC Not Cooling", min: 350, max: 800 },
      { service: "Gas Refill", min: 700, max: 1400 },
      { service: "AC Deep Cleaning", min: 300, max: 600 },
    ],
    recentWorks: [
      { title: "1.5T Split AC Foam Jet Service", area: "Gandhipuram", duration: "50 min", price: 499 },
      { title: "R32 Gas Top-up & Leak Check", area: "RS Puram", duration: "1 hr", price: 1150 },
    ],
    reviews: [
      { author: "Deepa K.", rating: 5, comment: "Cooling restored to 16°C immediately. Honest quote.", date: "Yesterday" },
      { author: "Santhosh B.", rating: 5, comment: "Punctual and thorough foam wash.", date: "5 days ago" },
    ],
  },
  {
    id: "wrk-arjun-04",
    name: "Arjun P.",
    trade: "mechanic",
    tradeLabel: "Mechanic",
    tradeIcon: "🚗",
    rating: 4.7,
    jobsCompleted: 189,
    experienceYears: 6,
    startingPrice: 149,
    etaLabel: "10 mins",
    verified: true,
    bio: "24×7 roadside car & two-wheeler breakdown, jumpstart, and tubeless puncture specialist.",
    skills: ["Battery Jumpstart", "Car Puncture", "Engine Stall"],
    availableSlots: ["Now (SOS)", "Today 7:00 PM", "Tomorrow 8:30 AM"],
    pricing: [
      { service: "Bike Puncture", min: 80, max: 150 },
      { service: "Battery Jumpstart", min: 250, max: 400 },
      { service: "Car Puncture", min: 150, max: 280 },
    ],
    recentWorks: [
      { title: "Swift Battery Jumpstart", area: "Avinashi Rd", duration: "20 min", price: 300 },
      { title: "Tubeless Tyre Mushroom Patch", area: "Town Hall", duration: "25 min", price: 220 },
    ],
    reviews: [
      { author: "Rahul M.", rating: 5, comment: "Saved us late night when car battery died.", date: "4 days ago" },
    ],
  },
  {
    id: "wrk-mani-05",
    name: "Mani S.",
    trade: "carpenter",
    tradeLabel: "Carpenter",
    tradeIcon: "🪚",
    rating: 4.8,
    jobsCompleted: 146,
    experienceYears: 9,
    startingPrice: 249,
    etaLabel: "22 mins",
    verified: true,
    bio: "Custom woodwork, modular kitchen hinges, door alignment, and wardrobe repairs.",
    skills: ["Door / Window Fix", "Furniture Repair", "Lock / Hinge Install"],
    availableSlots: ["Today 4:30 PM", "Tomorrow 10:30 AM"],
    pricing: [
      { service: "Door / Window Fix", min: 250, max: 600 },
      { service: "Furniture Repair", min: 300, max: 750 },
      { service: "Lock / Hinge Install", min: 180, max: 400 },
    ],
    recentWorks: [
      { title: "Hydraulic Soft-Close Hinge Set", area: "Saravanampatti", duration: "45 min", price: 450 },
    ],
    reviews: [
      { author: "Lakshmi V.", rating: 5, comment: "Fixed our jamming main door in 20 minutes.", date: "1 week ago" },
    ],
  },
  {
    id: "wrk-deepak-06",
    name: "Deepak R.",
    trade: "locksmith",
    tradeLabel: "Locksmith",
    tradeIcon: "🔒",
    rating: 4.9,
    jobsCompleted: 275,
    experienceYears: 6,
    startingPrice: 199,
    etaLabel: "14 mins",
    verified: true,
    bio: "Non-destructive door unlocking, Yale/Godrej smart lock installation, and key duplication.",
    skills: ["Door Lock Unlock", "Digital Lock Setup", "Key Duplication"],
    availableSlots: ["Now (SOS)", "Today 6:00 PM"],
    pricing: [
      { service: "Door Lock Unlock", min: 200, max: 450 },
      { service: "Digital Lock Setup", min: 500, max: 1200 },
      { service: "Key Duplication", min: 120, max: 300 },
    ],
    recentWorks: [
      { title: "Godrej Smart Lock Setup", area: "Vadavalli", duration: "40 min", price: 750 },
    ],
    reviews: [
      { author: "Naveen P.", rating: 5, comment: "Opened locked bedroom door without any damage.", date: "3 days ago" },
    ],
  },
];

const STORAGE_KEY = "kaizy_workflow_bookings_v1";
const WORKER_ONLINE_KEY = "kaizy_worker_online_v1";

export function getWorkflowBookings(): WorkflowBooking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveWorkflowBookings(bookings: WorkflowBooking[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    window.dispatchEvent(new Event("kaizy-bookings-updated"));
  } catch {}
}

export function createWorkflowBooking(input: {
  trade: string;
  tradeIcon: string;
  problem: string;
  description?: string;
  images?: string[];
  mode: "sos" | "scheduled";
  scheduledSlot?: string;
  address: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  worker?: DirectoryWorker;
  hirerName?: string;
  estimatedPrice: number;
  initialStatus?: WorkflowStatus;
}): WorkflowBooking {
  const matched =
    input.worker ||
    VERIFIED_WORKERS.find((w) => w.trade === input.trade) ||
    VERIFIED_WORKERS[0];

  const visitCharge = 49;
  const labourCharge = Math.max(150, input.estimatedPrice);
  const platformFee = Math.round(labourCharge * 0.1);
  const totalAmount = labourCharge + platformFee;
  const netToWorker = labourCharge - 5;
  const now = new Date().toISOString();

  const booking: WorkflowBooking = {
    id: `KZ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    trade: input.trade,
    tradeIcon: input.tradeIcon,
    problem: input.problem,
    description: input.description,
    images: input.images || [],
    mode: input.mode,
    scheduledSlot: input.scheduledSlot,
    address: input.address,
    landmark: input.landmark,
    lat: input.lat,
    lng: input.lng,
    status: input.initialStatus || (input.worker ? "accepted" : "searching"),
    workerId: matched.id,
    workerName: matched.name,
    workerPhone: "+91 98765 43210",
    workerRating: matched.rating,
    workerVerified: matched.verified,
    hirerName: input.hirerName || "Home Owner",
    hirerPhone: "+91 90033 60493",
    distanceKm: 2.1,
    etaMins: 12,
    visitCharge,
    labourCharge,
    partsCost: 0,
    platformFee,
    totalAmount,
    netToWorker,
    otp: String(Math.floor(1000 + Math.random() * 9000)),
    createdAt: now,
    updatedAt: now,
  };

  const list = getWorkflowBookings();
  saveWorkflowBookings([booking, ...list]);
  return booking;
}

export function updateWorkflowBooking(
  id: string,
  patch: Partial<WorkflowBooking>
): WorkflowBooking | null {
  const list = getWorkflowBookings();
  let updated: WorkflowBooking | null = null;
  const next = list.map((b) => {
    if (b.id !== id) return b;
    updated = { ...b, ...patch, updatedAt: new Date().toISOString() };
    return updated;
  });
  saveWorkflowBookings(next);
  return updated;
}

export function getWorkerOnlineState(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const v = localStorage.getItem(WORKER_ONLINE_KEY);
    return v === null ? true : v === "true";
  } catch {
    return true;
  }
}

export function setWorkerOnlineState(online: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WORKER_ONLINE_KEY, String(online));
  } catch {}
}

export function getNavigationUrl(
  address: string,
  landmark?: string,
  lat?: number,
  lng?: number
): string {
  if (typeof lat === "number" && typeof lng === "number") {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  const dest = landmark ? `${address}, ${landmark}` : address;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export function calculateDistanceKm(
  lat1?: number,
  lng1?: number,
  lat2?: number,
  lng2?: number
): number | null {
  if (
    typeof lat1 !== "number" ||
    typeof lng1 !== "number" ||
    typeof lat2 !== "number" ||
    typeof lng2 !== "number"
  ) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function estimateEtaMins(distanceKm: number): number {
  return Math.max(4, Math.round(distanceKm * 3.2));
}

const WORKER_LOC_KEY = "kaizy_worker_location_v1";

export function getSavedWorkerLocation(): { address: string; lat?: number; lng?: number } {
  if (typeof window === "undefined") return { address: "Location not set" };
  try {
    const raw = localStorage.getItem(WORKER_LOC_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { address: "Tap Update GPS to detect" };
}

export function saveWorkerLocation(loc: { address: string; lat?: number; lng?: number }): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WORKER_LOC_KEY, JSON.stringify(loc));
  } catch {}
}

export async function detectCurrentLocation(): Promise<{
  ok: boolean;
  address: string;
  lat?: number;
  lng?: number;
  error?: string;
}> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    return {
      ok: false,
      address: "",
      error: "GPS not supported in this browser. Enter your address manually.",
    };
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        // 1. Primary: BigDataCloud client reverse geocode (CORS-safe, fast)
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
          );
          if (res.ok) {
            const d = await res.json();
            const parts = [
              d.locality || d.citySubdivision,
              d.city || d.principalSubdivision,
            ].filter(Boolean);
            if (parts.length > 0) {
              resolve({ ok: true, address: parts.join(", "), lat, lng });
              return;
            }
          }
        } catch {}

        // 2. Fallback: Nominatim
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16`,
            { headers: { "Accept-Language": "en" } }
          );
          if (res.ok) {
            const data = await res.json();
            const parts = [
              data?.address?.road || data?.address?.neighbourhood || data?.address?.suburb,
              data?.address?.city || data?.address?.town || data?.address?.state_district,
            ].filter(Boolean);
            if (parts.length > 0) {
              resolve({ ok: true, address: parts.join(", "), lat, lng });
              return;
            }
          }
        } catch {}

        resolve({
          ok: true,
          address: `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          lat,
          lng,
        });
      },
      (err) => {
        const reason =
          err.code === 1
            ? "Location permission denied. Allow location in browser settings or type your address."
            : err.code === 3
            ? "GPS timed out. Try again or enter your address manually."
            : "Location unavailable. Enter your address manually.";
        resolve({ ok: false, address: "", error: reason });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

// ── Chat & Location Sharing Store ──
export interface WorkflowChatMessage {
  id: string;
  bookingId: string;
  senderRole: "worker" | "hirer";
  senderName: string;
  type: "text" | "location";
  text: string;
  locationLabel?: string;
  mapsUrl?: string;
  createdAt: string;
}

const CHAT_KEY = "kaizy_workflow_chat_v1";

export function getChatMessages(bookingId: string): WorkflowChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    const all: Record<string, WorkflowChatMessage[]> = raw ? JSON.parse(raw) : {};
    return all[bookingId] || [];
  } catch {
    return [];
  }
}

export function sendChatMessage(
  bookingId: string,
  msg: Omit<WorkflowChatMessage, "id" | "bookingId" | "createdAt">
): WorkflowChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    const all: Record<string, WorkflowChatMessage[]> = raw ? JSON.parse(raw) : {};
    const list = all[bookingId] || [];
    const nextMsg: WorkflowChatMessage = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookingId,
      createdAt: new Date().toISOString(),
    };
    const nextList = [...list, nextMsg];
    all[bookingId] = nextList;
    localStorage.setItem(CHAT_KEY, JSON.stringify(all));
    window.dispatchEvent(new Event("kaizy-chat-updated"));
    return nextList;
  } catch {
    return [];
  }
}
