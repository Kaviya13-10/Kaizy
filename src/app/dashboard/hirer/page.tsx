"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/stores/ThemeStore";
import { useAuth } from "@/stores/AuthStore";
import { useToast } from "@/components/ToastNotification";
import LoadingShell from "@/components/LoadingShell";
import ChatDrawer from "@/components/ChatDrawer";
import { Button, Input, Chip, WorkerCard, EmptyState } from "@/components/ui";
import {
  TRADES_CATALOG,
  VERIFIED_WORKERS,
  WorkflowBooking,
  DirectoryWorker,
  getWorkflowBookings,
  createWorkflowBooking,
  updateWorkflowBooking,
  detectCurrentLocation,
} from "@/lib/workflow-store";
import { formatPrice } from "@/lib/formatters";
import { Bell, Sun, Moon, MapPin, Check, X, Star, ShieldCheck, Calendar, Zap, MessageSquare, Phone, LogOut, Camera, LocateFixed } from "lucide-react";

const STATUS_META: Record<string, { label: string; tone: "brand" | "success" | "danger" | "warning" | "info"; step: number }> = {
  searching: { label: "Searching", tone: "warning", step: 0 },
  accepted: { label: "Worker Confirmed", tone: "brand", step: 1 },
  en_route: { label: "On the Way", tone: "info", step: 2 },
  arrived: { label: "Arrived", tone: "info", step: 2 },
  quote_sent: { label: "Quote Ready", tone: "warning", step: 3 },
  quote_approved: { label: "Quote Approved", tone: "success", step: 3 },
  in_progress: { label: "Work In Progress", tone: "brand", step: 3 },
  completed: { label: "Completed", tone: "success", step: 4 },
  cancelled: { label: "Cancelled", tone: "danger", step: 0 },
};

export default function OwnerDashboardPage() {
  const router = useRouter();
  const { isDark, toggle } = useTheme();
  const { user, userType, logout } = useAuth();
  const { addToast } = useToast();

  useEffect(() => {
    if (userType === "worker") router.replace("/dashboard/worker");
  }, [userType, router]);

  const [bookings, setBookings] = useState<WorkflowBooking[]>([]);
  const [address, setAddress] = useState("RS Puram, Coimbatore");
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [landmark, setLandmark] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [problemImages, setProblemImages] = useState<string[]>([]);
  const [editingAddress, setEditingAddress] = useState(false);

  // Interactive Booking Builder state
  const [selectedTradeKey, setSelectedTradeKey] = useState<string>("electrician");
  const [selectedProblemIdx, setSelectedProblemIdx] = useState<number>(0);
  const [bookingMode, setBookingMode] = useState<"sos" | "scheduled">("sos");
  const [selectedSlot, setSelectedSlot] = useState<string>("Today 4:00 PM");
  const [selectedWorker, setSelectedWorker] = useState<DirectoryWorker | null>(null);
  const [dispatching, setDispatching] = useState(false);

  // Worker directory filter & search
  const [workerSearch, setWorkerSearch] = useState("");
  const [filterTrade, setFilterTrade] = useState<string>("all");

  // Interactive Modals
  const [profileModalWorker, setProfileModalWorker] = useState<DirectoryWorker | null>(null);
  const [profileSelectedSlot, setProfileSelectedSlot] = useState<string>("Now (SOS)");
  const [bookingDetailsModal, setBookingDetailsModal] = useState<WorkflowBooking | null>(null);
  const [quoteModalBooking, setQuoteModalBooking] = useState<WorkflowBooking | null>(null);
  const [reviewModalBooking, setReviewModalBooking] = useState<WorkflowBooking | null>(null);
  const [chatBooking, setChatBooking] = useState<WorkflowBooking | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [reviewText, setReviewText] = useState<string>("");

  const loadBookings = useCallback(() => {
    setBookings(getWorkflowBookings());
  }, []);

  useEffect(() => {
    loadBookings();
    const onStorage = () => loadBookings();
    window.addEventListener("storage", onStorage);
    window.addEventListener("kaizy-bookings-updated", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("kaizy-bookings-updated", onStorage);
    };
  }, [loadBookings]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    logout();
    router.replace("/login");
  };

  const handleDetectLocation = async () => {
    setDetectingLoc(true);
    const loc = await detectCurrentLocation();
    setDetectingLoc(false);
    if (loc.ok && loc.address) {
      setAddress(loc.address);
      setCoords({ lat: loc.lat, lng: loc.lng });
      addToast({
        type: "success",
        icon: "✓",
        title: "Location Detected",
        body: loc.address,
      });
    } else {
      setEditingAddress(true);
      addToast({
        type: "error",
        icon: "✕",
        title: "Location Not Detected",
        body: loc.error || "Please type your service address manually.",
      });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setProblemImages((prev) => [...prev, reader.result as string].slice(0, 3));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const activeTrade = useMemo(
    () => TRADES_CATALOG.find((t) => t.key === selectedTradeKey) || TRADES_CATALOG[0],
    [selectedTradeKey]
  );
  const activeProblem = activeTrade.problems[selectedProblemIdx] || activeTrade.problems[0];

  const filteredWorkers = useMemo(() => {
    return VERIFIED_WORKERS.filter((w) => {
      const matchesTrade = filterTrade === "all" || w.trade === filterTrade;
      const q = workerSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.tradeLabel.toLowerCase().includes(q) ||
        w.skills.some((s) => s.toLowerCase().includes(q));
      return matchesTrade && matchesQuery;
    });
  }, [filterTrade, workerSearch]);

  if (userType === "worker") {
    return <LoadingShell />;
  }

  const activeBookings = bookings.filter((b) => !["completed", "cancelled"].includes(b.status));
  const pastBookings = bookings.filter((b) => ["completed", "cancelled"].includes(b.status));

  const handleDispatch = () => {
    setDispatching(true);
    setTimeout(() => {
      const avgEst = Math.round((activeProblem.min + activeProblem.max) / 2);
      const created = createWorkflowBooking({
        trade: activeTrade.key,
        tradeIcon: activeTrade.icon,
        problem: activeProblem.label,
        description: problemDescription.trim() || undefined,
        images: problemImages,
        mode: bookingMode,
        scheduledSlot: bookingMode === "scheduled" ? selectedSlot : undefined,
        address: address.trim() || "RS Puram, Coimbatore",
        landmark: landmark.trim() || undefined,
        lat: coords.lat,
        lng: coords.lng,
        worker: selectedWorker || undefined,
        hirerName: user?.name || "Home Owner",
        estimatedPrice: avgEst,
        initialStatus: selectedWorker ? "accepted" : "searching",
      });
      setBookings(getWorkflowBookings());
      setDispatching(false);
      setSelectedWorker(null);
      setProblemDescription("");
      setProblemImages([]);
      setBookingDetailsModal(created);
      addToast({
        type: "success",
        icon: "✓",
        title: selectedWorker
          ? `Booked ${created.workerName}`
          : bookingMode === "sos"
          ? `Dispatched to ${activeTrade.label}s`
          : `Scheduled for ${selectedSlot}`,
        body: `Booking ${created.id} · Start OTP: ${created.otp}`,
      });
    }, 280);
  };

  const handleAdvanceStatus = (b: WorkflowBooking, nextStatus: WorkflowBooking["status"]) => {
    updateWorkflowBooking(b.id, { status: nextStatus });
    loadBookings();
    addToast({
      type: "info",
      icon: "⚡",
      title: `Booking ${b.id} updated`,
      body: `Status: ${STATUS_META[nextStatus]?.label || nextStatus}`,
    });
  };

  const handleApproveQuote = (b: WorkflowBooking) => {
    updateWorkflowBooking(b.id, { status: "in_progress" });
    setQuoteModalBooking(null);
    loadBookings();
    addToast({
      type: "payment",
      icon: "✓",
      title: "Quote Approved & Paid",
      body: `${formatPrice(b.totalAmount)} secured in escrow. Work is in progress.`,
    });
  };

  const handleDeclineQuote = (b: WorkflowBooking) => {
    updateWorkflowBooking(b.id, { status: "cancelled" });
    setQuoteModalBooking(null);
    loadBookings();
    addToast({
      type: "error",
      icon: "✕",
      title: "Quote Declined",
      body: "Booking cancelled. No money was charged.",
    });
  };

  const handleCompleteAndRelease = (b: WorkflowBooking) => {
    const completed = updateWorkflowBooking(b.id, { status: "completed" });
    loadBookings();
    addToast({
      type: "success",
      icon: "✓",
      title: "Payment Released",
      body: `${formatPrice(b.netToWorker)} released to ${b.workerName}.`,
    });
    if (completed) {
      setRatingStars(5);
      setReviewText("");
      setReviewModalBooking(completed);
    }
  };

  const handleSubmitReview = () => {
    if (!reviewModalBooking) return;
    updateWorkflowBooking(reviewModalBooking.id, {
      ratingGiven: ratingStars,
      reviewComment: reviewText.trim() || "Great service!",
    });
    setReviewModalBooking(null);
    loadBookings();
    addToast({
      type: "success",
      icon: "✓",
      title: "Review Submitted",
      body: `Rated ${reviewModalBooking.workerName} ${ratingStars}★`,
    });
  };

  const handleCancelBooking = (b: WorkflowBooking) => {
    updateWorkflowBooking(b.id, { status: "cancelled" });
    loadBookings();
    addToast({
      type: "info",
      icon: "✕",
      title: `Booking ${b.id} cancelled`,
      body: "No money was charged.",
    });
  };

  const userName = (user?.name || "").split(" ")[0] || "Home Owner";

  return (
    <div className="min-h-screen pb-nav select-none" style={{ background: "var(--bg-0)" }}>
      {/* ── TOP HEADER ── */}
      <header className="px-4 pt-5 pb-4 border-b" style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-1"
              style={{ background: "var(--brand-tint)", color: "var(--brand)" }}
            >
              Owner Dashboard
            </span>
            <h1 className="text-[20px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
              Welcome, {userName}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center border active:scale-[0.97]"
              style={{ background: "var(--bg-2)", borderColor: "var(--border-1)", color: "var(--text-1)" }}
            >
              <Bell size={20} strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center border active:scale-[0.97]"
              style={{ background: "var(--bg-2)", borderColor: "var(--border-1)", color: "var(--text-1)" }}
            >
              {isDark ? <Sun size={20} strokeWidth={1.8} /> : <Moon size={20} strokeWidth={1.8} />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center border active:scale-[0.97]"
              style={{ background: "var(--danger-tint)", borderColor: "var(--danger)", color: "var(--danger)" }}
            >
              <LogOut size={18} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Service Address Bar with Current Location GPS Button */}
        <div
          className="mt-3 rounded-[14px] p-3 flex items-center justify-between gap-2 border"
          style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "var(--info-tint)", color: "var(--info)" }}
            >
              <MapPin size={16} strokeWidth={2.2} />
            </div>
            {editingAddress ? (
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={() => setEditingAddress(false)}
                onKeyDown={(e) => e.key === "Enter" && setEditingAddress(false)}
                autoFocus
                className="flex-1 bg-transparent text-[13px] font-bold outline-none"
                style={{ color: "var(--text-1)" }}
              />
            ) : (
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                  Service Location
                </p>
                <p className="text-[13px] font-bold truncate" style={{ color: "var(--text-1)" }}>
                  {address}
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingLoc}
              aria-label="Use current GPS location"
              className="px-2.5 py-1.5 min-h-[36px] rounded-[10px] text-[11px] font-bold inline-flex items-center gap-1"
              style={{ background: "var(--info-tint)", color: "var(--info)" }}
            >
              <LocateFixed size={13} />
              <span>{detectingLoc ? "..." : "GPS"}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditingAddress((v) => !v)}
              className="px-3 py-1.5 min-h-[36px] rounded-[10px] text-[12px] font-bold"
              style={{ background: "var(--brand-tint)", color: "var(--brand)" }}
            >
              {editingAddress ? "Save" : "Edit"}
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 pt-5 space-y-6">
        {/* ── 1. ACTIVE WORKFLOW BOOKINGS ── */}
        {activeBookings.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
                Active Jobs ({activeBookings.length})
              </h2>
              <Link href="/hirer/my-jobs" className="text-[12px] font-bold" style={{ color: "var(--brand)" }}>
                View All →
              </Link>
            </div>

            {activeBookings.map((b) => {
              const meta = STATUS_META[b.status] || STATUS_META.accepted;
              return (
                <div
                  key={b.id}
                  className="rounded-[20px] p-4 space-y-3 border"
                  style={{ background: "var(--bg-2)", borderColor: "var(--border-2)", boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-[14px] flex items-center justify-center text-[22px] shrink-0"
                        style={{ background: "var(--brand-tint)" }}
                      >
                        {b.tradeIcon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
                          {b.problem}
                        </p>
                        <p className="text-[12px] truncate" style={{ color: "var(--text-2)" }}>
                          {b.workerName} · ★ {b.workerRating} · <span className="font-id">{b.id}</span>
                        </p>
                      </div>
                    </div>
                    <Chip variant="status" tone={meta.tone}>
                      {meta.label}
                    </Chip>
                  </div>

                  {/* 4-Stage Progress Bar */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {["Confirmed", "En Route", "Working", "Done"].map((label, idx) => {
                      const active = meta.step >= idx + 1;
                      return (
                        <div key={label} className="space-y-1">
                          <div
                            className="h-1.5 rounded-full transition-all"
                            style={{ background: active ? "var(--brand)" : "var(--bg-3)" }}
                          />
                          <p
                            className="text-[10px] font-bold text-center"
                            style={{ color: active ? "var(--text-1)" : "var(--text-3)" }}
                          >
                            {label}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Details Row */}
                  <div
                    className="rounded-[12px] p-2.5 space-y-1.5 text-[12px]"
                    style={{ background: "var(--bg-1)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span style={{ color: "var(--text-2)" }}>
                        Start OTP: <strong className="font-id" style={{ color: "var(--brand)" }}>{b.otp}</strong>
                      </span>
                      <span className="font-syne text-[15px]" style={{ color: "var(--text-1)" }}>
                        {formatPrice(b.totalAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] truncate" style={{ color: "var(--text-3)" }}>
                      📍 {b.address}{b.landmark ? ` (${b.landmark})` : ""}
                    </p>
                  </div>

                  {/* Chat / Share Location / Call / Details & OTP */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setBookingDetailsModal(b)}
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1 text-[11px] font-extrabold"
                      style={{ background: "var(--bg-1)", color: "var(--text-1)", border: "1px solid var(--border-1)" }}
                    >
                      View &amp; OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatBooking(b)}
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1 text-[11px] font-extrabold"
                      style={{ background: "var(--brand-tint)", color: "var(--brand)" }}
                    >
                      <MessageSquare size={13} /> Chat / Pin
                    </button>
                    <a
                      href={`tel:${(b.workerPhone || "+919876543210").replace(/\s+/g, "")}`}
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1 text-[11px] font-extrabold"
                      style={{ background: "var(--success-tint)", color: "var(--success)" }}
                    >
                      <Phone size={13} /> Call
                    </a>
                  </div>

                  {/* Contextual Workflow Actions */}
                  <div className="flex flex-wrap gap-2">
                    {b.status === "accepted" && (
                      <Button
                        variant="secondary"
                        onClick={() => handleAdvanceStatus(b, "quote_sent")}
                        className="flex-1 text-[12px]"
                      >
                        Simulate Worker Quote
                      </Button>
                    )}
                    {b.status === "quote_sent" && (
                      <Button variant="success" onClick={() => setQuoteModalBooking(b)} className="flex-1">
                        ✓ Review &amp; Approve Quote ({formatPrice(b.totalAmount)})
                      </Button>
                    )}
                    {(b.status === "in_progress" || b.status === "quote_approved" || b.status === "en_route" || b.status === "arrived") && (
                      <Button variant="success" onClick={() => handleCompleteAndRelease(b)} className="flex-1">
                        ✓ Confirm Done &amp; Release Pay
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => handleCancelBooking(b)} style={{ color: "var(--danger)" }}>
                      ✕ Cancel
                    </Button>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* ── 2. INTERACTIVE BOOKING BUILDER ── */}
        <section
          className="rounded-[22px] p-4 space-y-4 border"
          style={{ background: "var(--bg-1)", borderColor: "var(--border-1)", boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
                Book a Skilled Worker
              </h2>
              <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                Select trade, problem &amp; mode — instant dispatch
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: "var(--success-tint)", color: "var(--success)" }}>
              ✓ {VERIFIED_WORKERS.length} Verified
            </span>
          </div>

          {/* Trade 2x4 Grid */}
          <div className="grid grid-cols-4 gap-2">
            {TRADES_CATALOG.map((trade) => {
              const active = trade.key === selectedTradeKey;
              return (
                <button
                  key={trade.key}
                  type="button"
                  onClick={() => {
                    setSelectedTradeKey(trade.key);
                    setSelectedProblemIdx(0);
                    setSelectedWorker(null);
                  }}
                  className="rounded-[14px] p-2.5 min-h-[72px] flex flex-col items-center justify-center gap-1 transition-transform duration-[80ms] active:scale-[0.97]"
                  style={{
                    background: active ? "var(--brand-tint)" : "var(--bg-2)",
                    border: active ? "2px solid var(--brand)" : "1px solid var(--border-1)",
                  }}
                >
                  <span className="text-[22px] leading-none">{trade.icon}</span>
                  <span
                    className="text-[11px] font-bold text-center leading-tight"
                    style={{ color: active ? "var(--brand)" : "var(--text-1)" }}
                  >
                    {trade.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Problem Type Chips */}
          <div className="space-y-2">
            <p className="text-[12px] font-bold" style={{ color: "var(--text-2)" }}>
              What needs fixing?
            </p>
            <div className="flex flex-wrap gap-2">
              {activeTrade.problems.map((prob, idx) => (
                <Chip
                  key={prob.label}
                  variant="category"
                  active={selectedProblemIdx === idx}
                  onClick={() => setSelectedProblemIdx(idx)}
                >
                  {prob.label} · {formatPrice(prob.min)}–{formatPrice(prob.max)}
                </Chip>
              ))}
            </div>
          </div>

          {/* Mode Toggle: SOS vs Schedule Later */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBookingMode("sos")}
              className="rounded-[14px] p-3 min-h-[52px] flex items-center justify-center gap-2 text-[13px] font-extrabold transition-all active:scale-[0.97]"
              style={{
                background: bookingMode === "sos" ? "var(--danger)" : "var(--bg-2)",
                color: bookingMode === "sos" ? "#FFFFFF" : "var(--text-2)",
                border: bookingMode === "sos" ? "none" : "1px solid var(--border-1)",
              }}
            >
              <Zap size={16} />
              <span>Instant SOS</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingMode("scheduled")}
              className="rounded-[14px] p-3 min-h-[52px] flex items-center justify-center gap-2 text-[13px] font-extrabold transition-all active:scale-[0.97]"
              style={{
                background: bookingMode === "scheduled" ? "var(--brand)" : "var(--bg-2)",
                color: bookingMode === "scheduled" ? "#FFFFFF" : "var(--text-2)",
                border: bookingMode === "scheduled" ? "none" : "1px solid var(--border-1)",
              }}
            >
              <Calendar size={16} />
              <span>Schedule Later</span>
            </button>
          </div>

          {bookingMode === "scheduled" && (
            <div className="flex flex-wrap gap-2">
              {["Today 4:00 PM", "Today 6:30 PM", "Tomorrow 10:00 AM", "Tomorrow 2:00 PM"].map((slot) => (
                <Chip
                  key={slot}
                  variant="filter"
                  active={selectedSlot === slot}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slot}
                </Chip>
              ))}
            </div>
          )}

          {/* Optional Landmark & Problem Details + Photos */}
          <Input
            placeholder="Describe the issue (e.g. Kitchen MCB tripping repeatedly)"
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            onVoiceResult={(txt) => setProblemDescription(txt)}
          />
          <Input
            placeholder="Landmark / Door no. (e.g. Near blue gate, 2nd floor)"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            onVoiceResult={(txt) => setLandmark(txt)}
          />
          <div className="space-y-2">
            <label
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] text-[12px] font-bold cursor-pointer border active:scale-95"
              style={{ background: "var(--bg-2)", borderColor: "var(--border-1)", color: "var(--text-1)" }}
            >
              <Camera size={16} style={{ color: "var(--brand)" }} />
              <span>Attach Problem Photos ({problemImages.length}/3)</span>
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
            </label>
            {problemImages.length > 0 && (
              <div className="flex gap-2">
                {problemImages.map((src, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-[12px] overflow-hidden border" style={{ borderColor: "var(--border-1)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Problem ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => setProblemImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Summary & Primary CTA */}
          <div
            className="rounded-[14px] p-3 flex items-center justify-between text-[12px]"
            style={{ background: "var(--bg-2)", border: "1px solid var(--border-1)" }}
          >
            <div>
              <p className="font-bold" style={{ color: "var(--text-1)" }}>
                {selectedWorker ? `Assigned: ${selectedWorker.name}` : `Auto-match nearest ${activeTrade.label}`}
              </p>
              <p style={{ color: "var(--text-3)" }}>
                ₹49 visit charge · Escrow protected
              </p>
            </div>
            <p className="text-[18px] font-syne" style={{ color: "var(--brand)" }}>
              {formatPrice(activeProblem.min)}–{formatPrice(activeProblem.max)}
            </p>
          </div>

          <Button
            variant={bookingMode === "sos" ? "danger" : "primary"}
            fullWidth
            loading={dispatching}
            onClick={handleDispatch}
          >
            {bookingMode === "sos"
              ? `🚨 Dispatch ${activeTrade.label} Now`
              : `📅 Confirm Booking (${selectedSlot})`}
          </Button>
        </section>

        {/* ── 3. BROWSE VERIFIED WORKERS ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
              Verified Workers Nearby
            </h2>
            <span className="text-[12px] font-bold" style={{ color: "var(--text-3)" }}>
              {filteredWorkers.length} available
            </span>
          </div>

          <Input
            placeholder="Search by trade, name, or skill..."
            value={workerSearch}
            onChange={(e) => setWorkerSearch(e.target.value)}
            onVoiceResult={(txt) => setWorkerSearch(txt)}
          />

          <div className="flex gap-2 overflow-x-auto pb-1">
            <Chip variant="filter" active={filterTrade === "all"} onClick={() => setFilterTrade("all")}>
              All Trades
            </Chip>
            {TRADES_CATALOG.slice(0, 6).map((t) => (
              <Chip
                key={t.key}
                variant="filter"
                active={filterTrade === t.key}
                onClick={() => setFilterTrade(t.key)}
              >
                {t.icon} {t.label}
              </Chip>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredWorkers.length === 0 ? (
              <EmptyState
                variant="no_workers_online"
                actionLabel="Reset Filter"
                onAction={() => {
                  setFilterTrade("all");
                  setWorkerSearch("");
                }}
              />
            ) : (
              filteredWorkers.map((w, idx) => (
                <WorkerCard
                  key={w.id}
                  variant="full-width"
                  state={
                    selectedWorker?.id === w.id
                      ? "selected"
                      : idx === 0 && filterTrade === "all"
                      ? "best-match"
                      : "default"
                  }
                  name={w.name}
                  trade={w.tradeLabel}
                  tradeIcon={w.tradeIcon}
                  rating={w.rating}
                  startingPrice={w.startingPrice}
                  availabilityText={`${w.etaLabel} · ${w.jobsCompleted} jobs`}
                  verified={w.verified}
                  onSelect={() => {
                    setProfileSelectedSlot(w.availableSlots[0] || "Now (SOS)");
                    setProfileModalWorker(w);
                  }}
                  onAction={() => {
                    const created = createWorkflowBooking({
                      trade: w.trade,
                      tradeIcon: w.tradeIcon,
                      problem: w.skills[0] || w.tradeLabel,
                      mode: "sos",
                      address,
                      landmark: landmark.trim() || undefined,
                      lat: coords.lat,
                      lng: coords.lng,
                      worker: w,
                      hirerName: user?.name || "Home Owner",
                      estimatedPrice: w.startingPrice,
                    });
                    setBookings(getWorkflowBookings());
                    setBookingDetailsModal(created);
                    addToast({
                      type: "success",
                      icon: "✓",
                      title: `Booked ${w.name}`,
                      body: `Booking ${created.id} · Start OTP: ${created.otp}`,
                    });
                  }}
                  actionLabel="Book"
                />
              ))
            )}
          </div>
        </section>

        {/* ── 4. BOOKING HISTORY & QUICK LINKS ── */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
            Recent History
          </h2>
          {pastBookings.length === 0 ? (
            <EmptyState
              variant="no_bookings"
              message="Completed and cancelled jobs will appear here."
            />
          ) : (
            <div className="space-y-2">
              {pastBookings.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="rounded-[16px] p-3.5 flex items-center justify-between gap-3 border"
                  style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[22px]">{b.tradeIcon}</span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold truncate" style={{ color: "var(--text-1)" }}>
                        {b.problem} · {b.workerName}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
                        <span className="font-id">{b.id}</span> ·{" "}
                        {b.ratingGiven ? `Rated ${b.ratingGiven}★` : STATUS_META[b.status]?.label}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-syne text-[14px]" style={{ color: "var(--text-1)" }}>
                      {formatPrice(b.totalAmount)}
                    </span>
                    {b.status === "completed" && !b.ratingGiven && (
                      <button
                        type="button"
                        onClick={() => {
                          setRatingStars(5);
                          setReviewText("");
                          setReviewModalBooking(b);
                        }}
                        className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-extrabold"
                        style={{ background: "var(--warning-tint)", color: "var(--warning)" }}
                      >
                        ★ Rate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <Link
              href="/kaizybot"
              className="rounded-[16px] p-3.5 flex items-center gap-2.5 border active:scale-[0.97]"
              style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
            >
              <MessageSquare size={20} style={{ color: "var(--brand)" }} />
              <div>
                <p className="text-[13px] font-bold" style={{ color: "var(--text-1)" }}>KonnectBot AI</p>
                <p className="text-[11px]" style={{ color: "var(--text-3)" }}>Ask in Tamil / Hindi</p>
              </div>
            </Link>
            <Link
              href="/onboarding/hirer/profile"
              className="rounded-[16px] p-3.5 flex items-center gap-2.5 border active:scale-[0.97]"
              style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
            >
              <ShieldCheck size={20} style={{ color: "var(--success)" }} />
              <div>
                <p className="text-[13px] font-bold" style={{ color: "var(--text-1)" }}>Owner Onboarding</p>
                <p className="text-[11px]" style={{ color: "var(--text-3)" }}>Profile &amp; Saved Address</p>
              </div>
            </Link>
          </div>
        </section>
      </div>

      {/* ── QUOTE APPROVAL MODAL ── */}
      {quoteModalBooking && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[440px] rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-extrabold" style={{ color: "var(--text-1)" }}>
                On-Site Diagnosis Quote
              </h3>
              <button
                type="button"
                aria-label="Close quote modal"
                onClick={() => setQuoteModalBooking(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "var(--bg-2)", color: "var(--text-2)" }}
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-[13px]" style={{ color: "var(--text-2)" }}>
              {quoteModalBooking.diagnosisNote || `Diagnosis completed by ${quoteModalBooking.workerName} for ${quoteModalBooking.problem}.`}
            </p>
            <div className="rounded-[14px] p-3.5 space-y-2 text-[13px]" style={{ background: "var(--bg-2)" }}>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Labour Charge</span>
                <span className="font-bold" style={{ color: "var(--text-1)" }}>{formatPrice(quoteModalBooking.labourCharge)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Parts</span>
                <span className="font-bold" style={{ color: "var(--text-1)" }}>{formatPrice(quoteModalBooking.partsCost)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Platform Escrow Fee</span>
                <span className="font-bold" style={{ color: "var(--text-1)" }}>{formatPrice(quoteModalBooking.platformFee)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-extrabold" style={{ borderColor: "var(--border-1)" }}>
                <span style={{ color: "var(--text-1)" }}>Total Protected Escrow</span>
                <span className="font-syne text-[16px]" style={{ color: "var(--brand)" }}>{formatPrice(quoteModalBooking.totalAmount)}</span>
              </div>
            </div>
            <div className="flex gap-2.5">
              <Button variant="danger" onClick={() => handleDeclineQuote(quoteModalBooking)} className="w-[38%]">
                <X size={16} /> Decline
              </Button>
              <Button variant="success" onClick={() => handleApproveQuote(quoteModalBooking)} className="flex-1">
                <Check size={16} /> Approve &amp; Pay
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── REVIEW WORKER MODAL ── */}
      {reviewModalBooking && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[440px] rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <h3 className="text-[17px] font-extrabold text-center" style={{ color: "var(--text-1)" }}>
              Rate {reviewModalBooking.workerName}
            </h3>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Rate ${n} stars`}
                  onClick={() => setRatingStars(n)}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90"
                  style={{
                    background: n <= ratingStars ? "var(--warning-tint)" : "var(--bg-2)",
                    color: n <= ratingStars ? "var(--warning)" : "var(--text-3)",
                  }}
                >
                  <Star size={22} fill={n <= ratingStars ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
            <Input
              placeholder="Share feedback (optional)"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              onVoiceResult={(txt) => setReviewText(txt)}
            />
            <div className="flex gap-2.5">
              <Button variant="secondary" onClick={() => setReviewModalBooking(null)} className="w-[35%]">
                Skip
              </Button>
              <Button variant="primary" onClick={handleSubmitReview} className="flex-1">
                Submit Review
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* ── WORKER PROFILE MODAL (Before Booking: Works, Reviews, Pricing, Slots) ── */}
      {profileModalWorker && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[460px] max-h-[86vh] overflow-y-auto rounded-t-[28px] sm:rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-[26px] font-black text-white" style={{ background: "var(--brand)" }}>
                  {profileModalWorker.tradeIcon}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[18px] font-extrabold" style={{ color: "var(--text-1)" }}>
                      {profileModalWorker.name}
                    </h3>
                    {profileModalWorker.verified && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold" style={{ background: "var(--success-tint)", color: "var(--success)" }}>
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                    {profileModalWorker.tradeLabel} · {profileModalWorker.experienceYears} yrs exp · {profileModalWorker.etaLabel}
                  </p>
                  <p className="text-[12px] font-bold" style={{ color: "var(--warning)" }}>
                    ★ {profileModalWorker.rating} ({profileModalWorker.jobsCompleted} jobs completed)
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close profile"
                onClick={() => setProfileModalWorker(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "var(--bg-2)", color: "var(--text-2)" }}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>
              {profileModalWorker.bio}
            </p>

            {/* Transparent Pricing Table */}
            <div className="space-y-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Service Pricing
              </p>
              <div className="rounded-[14px] p-3 space-y-2" style={{ background: "var(--bg-2)" }}>
                {profileModalWorker.pricing.map((p) => (
                  <div key={p.service} className="flex justify-between text-[13px]">
                    <span style={{ color: "var(--text-1)" }}>{p.service}</span>
                    <span className="font-syne" style={{ color: "var(--brand)" }}>
                      {formatPrice(p.min)} – {formatPrice(p.max)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Works / Portfolio */}
            <div className="space-y-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Recent Completed Works
              </p>
              <div className="space-y-2">
                {profileModalWorker.recentWorks.map((rw, idx) => (
                  <div key={idx} className="rounded-[12px] p-3 flex items-center justify-between border" style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}>
                    <div>
                      <p className="text-[13px] font-bold" style={{ color: "var(--text-1)" }}>{rw.title}</p>
                      <p className="text-[11px]" style={{ color: "var(--text-3)" }}>{rw.area} · {rw.duration}</p>
                    </div>
                    <span className="font-syne text-[14px]" style={{ color: "var(--success)" }}>{formatPrice(rw.price)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="space-y-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Customer Reviews
              </p>
              <div className="space-y-2">
                {profileModalWorker.reviews.map((rev, idx) => (
                  <div key={idx} className="rounded-[12px] p-3 space-y-1 border" style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}>
                    <div className="flex justify-between text-[12px]">
                      <span className="font-bold" style={{ color: "var(--text-1)" }}>{rev.author}</span>
                      <span style={{ color: "var(--warning)" }}>{"★".repeat(rev.rating)} · {rev.date}</span>
                    </div>
                    <p className="text-[12px]" style={{ color: "var(--text-2)" }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Slots */}
            <div className="space-y-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Pick Time Slot
              </p>
              <div className="flex flex-wrap gap-2">
                {profileModalWorker.availableSlots.map((slot) => (
                  <Chip
                    key={slot}
                    variant="filter"
                    active={profileSelectedSlot === slot}
                    onClick={() => setProfileSelectedSlot(slot)}
                  >
                    {slot}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setSelectedWorker(profileModalWorker);
                  setSelectedTradeKey(profileModalWorker.trade);
                  setProfileModalWorker(null);
                  addToast({
                    type: "info",
                    icon: profileModalWorker.tradeIcon,
                    title: `${profileModalWorker.name} selected`,
                    body: "Customize details in the Booking Builder above.",
                  });
                }}
                className="w-[42%]"
              >
                Customize
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const isSos = profileSelectedSlot.toLowerCase().includes("now");
                  const created = createWorkflowBooking({
                    trade: profileModalWorker.trade,
                    tradeIcon: profileModalWorker.tradeIcon,
                    problem: profileModalWorker.skills[0] || profileModalWorker.tradeLabel,
                    description: problemDescription.trim() || undefined,
                    images: problemImages,
                    mode: isSos ? "sos" : "scheduled",
                    scheduledSlot: isSos ? undefined : profileSelectedSlot,
                    address,
                    landmark: landmark.trim() || undefined,
                    lat: coords.lat,
                    lng: coords.lng,
                    worker: profileModalWorker,
                    hirerName: user?.name || "Home Owner",
                    estimatedPrice: profileModalWorker.startingPrice,
                  });
                  setBookings(getWorkflowBookings());
                  setProfileModalWorker(null);
                  setBookingDetailsModal(created);
                }}
                className="flex-1"
              >
                ✓ Book {profileModalWorker.name} ({formatPrice(profileModalWorker.startingPrice)})
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── BOOKING DETAILS & START OTP MODAL (After Booking) ── */}
      {bookingDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[440px] rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase" style={{ background: "var(--success-tint)", color: "var(--success)" }}>
                  ✓ {STATUS_META[bookingDetailsModal.status]?.label || "Confirmed"}
                </span>
                <h3 className="text-[18px] font-extrabold mt-1" style={{ color: "var(--text-1)" }}>
                  {bookingDetailsModal.tradeIcon} {bookingDetailsModal.problem}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close booking details"
                onClick={() => setBookingDetailsModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "var(--bg-2)", color: "var(--text-2)" }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Start OTP Box */}
            <div className="rounded-[16px] p-4 text-center border" style={{ background: "var(--brand-tint)", borderColor: "var(--brand)" }}>
              <p className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: "var(--brand)" }}>
                Start Work OTP
              </p>
              <p className="text-[36px] font-syne tracking-[0.25em] mt-1" style={{ color: "var(--text-1)" }}>
                {bookingDetailsModal.otp}
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-2)" }}>
                Share this 4-digit OTP with {bookingDetailsModal.workerName} when they arrive to start work.
              </p>
            </div>

            <div className="rounded-[14px] p-3.5 space-y-2 text-[13px]" style={{ background: "var(--bg-2)" }}>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Booking ID</span>
                <span className="font-id font-bold" style={{ color: "var(--text-1)" }}>{bookingDetailsModal.id}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Assigned Worker</span>
                <span className="font-bold" style={{ color: "var(--text-1)" }}>{bookingDetailsModal.workerName} (★ {bookingDetailsModal.workerRating})</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--text-2)" }}>Location</span>
                <span className="font-bold text-right max-w-[200px] truncate" style={{ color: "var(--text-1)" }}>{bookingDetailsModal.address}</span>
              </div>
              <div className="flex justify-between border-t pt-2" style={{ borderColor: "var(--border-1)" }}>
                <span className="font-bold" style={{ color: "var(--text-1)" }}>Estimated Escrow</span>
                <span className="font-syne text-[16px]" style={{ color: "var(--brand)" }}>{formatPrice(bookingDetailsModal.totalAmount)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  const target = bookingDetailsModal;
                  setBookingDetailsModal(null);
                  setChatBooking(target);
                }}
                className="flex-1"
              >
                <MessageSquare size={16} /> Chat / Share Pin
              </Button>
              <Button variant="primary" onClick={() => setBookingDetailsModal(null)} className="flex-1">
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── CHAT & LOCATION SHARE DRAWER ── */}
      {chatBooking && (
        <ChatDrawer
          bookingId={chatBooking.id}
          role="hirer"
          senderName={userName}
          counterpartyName={chatBooking.workerName}
          counterpartyPhone={chatBooking.workerPhone}
          address={chatBooking.address}
          landmark={chatBooking.landmark}
          onClose={() => setChatBooking(null)}
        />
      )}
    </div>
  );
}
