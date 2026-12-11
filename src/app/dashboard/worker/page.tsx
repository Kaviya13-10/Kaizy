"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/stores/ThemeStore";
import { useAuth } from "@/stores/AuthStore";
import { useToast } from "@/components/ToastNotification";
import JobAlertOverlay, { JobAlert } from "@/components/JobAlertOverlay";
import ChatDrawer from "@/components/ChatDrawer";
import LoadingShell from "@/components/LoadingShell";
import { Button, Input, Chip, EmptyState } from "@/components/ui";
import {
  WorkflowBooking,
  getWorkflowBookings,
  createWorkflowBooking,
  updateWorkflowBooking,
  getWorkerOnlineState,
  setWorkerOnlineState,
  getNavigationUrl,
  detectCurrentLocation,
  calculateDistanceKm,
  estimateEtaMins,
  getSavedWorkerLocation,
  saveWorkerLocation,
} from "@/lib/workflow-store";
import { formatPrice } from "@/lib/formatters";
import { Bell, Sun, Moon, Award, Wallet, Check, Zap, ArrowRight, ShieldCheck, MapPin, Navigation, MessageSquare, Phone, LogOut, LocateFixed } from "lucide-react";

const SAMPLE_REQUESTS: JobAlert[] = [
  {
    id: "REQ-901",
    trade: "electrician",
    tradeIcon: "⚡",
    problem: "MCB / Switchboard Tripping",
    distance: 1.8,
    eta: 9,
    earnings: 380,
    hirerRating: 4.9,
    hirerName: "Priya N.",
    duration: "45 min",
    isEmergency: true,
    address: "RS Puram, Coimbatore",
  },
  {
    id: "REQ-902",
    trade: "electrician",
    tradeIcon: "⚡",
    problem: "Inverter Battery Wiring Check",
    distance: 3.1,
    eta: 14,
    earnings: 520,
    hirerRating: 4.8,
    hirerName: "Karthik S.",
    duration: "60 min",
    isEmergency: false,
    address: "Saibaba Colony, Coimbatore",
  },
];

export default function WorkerDashboardPage() {
  const router = useRouter();
  const { isDark, toggle } = useTheme();
  const { user, userType, logout } = useAuth();
  const { addToast } = useToast();

  useEffect(() => {
    if (userType === "hirer") router.replace("/dashboard/hirer");
  }, [userType, router]);

  const [isOnline, setIsOnline] = useState(true);
  const [period, setPeriod] = useState<"today" | "week" | "month">("today");
  const [bookings, setBookings] = useState<WorkflowBooking[]>([]);
  const [availableRequests, setAvailableRequests] = useState<JobAlert[]>(SAMPLE_REQUESTS);
  const [alertOverlay, setAlertOverlay] = useState<JobAlert | null>(null);

  // Active Job Interactive Quote & OTP states
  const [quoteModalBooking, setQuoteModalBooking] = useState<WorkflowBooking | null>(null);
  const [labourInput, setLabourInput] = useState("350");
  const [partsInput, setPartsInput] = useState("120");
  const [diagnosisInput, setDiagnosisInput] = useState("Faulty MCB breaker replaced and load tested");
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});

  // Withdraw Modal
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [upiId, setUpiId] = useState("captain@okaxis");
  const [withdrawnAmount, setWithdrawnAmount] = useState(0);
  const [chatBooking, setChatBooking] = useState<WorkflowBooking | null>(null);
  const [workerLocation, setWorkerLocation] = useState("Detecting location...");
  const [workerCoords, setWorkerCoords] = useState<{ lat?: number; lng?: number }>({});
  const [detectingLoc, setDetectingLoc] = useState(false);

  const loadData = useCallback(() => {
    setIsOnline(getWorkerOnlineState());
    setBookings(getWorkflowBookings());
    const savedLoc = getSavedWorkerLocation();
    setWorkerLocation(savedLoc.address);
    setWorkerCoords({ lat: savedLoc.lat, lng: savedLoc.lng });
  }, []);

  useEffect(() => {
    loadData();
    // Auto-detect worker's current GPS on mount if not saved yet
    const saved = getSavedWorkerLocation();
    if (typeof saved.lat !== "number") {
      detectCurrentLocation().then((loc) => {
        if (loc.ok && loc.address) {
          setWorkerLocation(loc.address);
          setWorkerCoords({ lat: loc.lat, lng: loc.lng });
          saveWorkerLocation({ address: loc.address, lat: loc.lat, lng: loc.lng });
        }
      });
    }
    const onStorage = () => loadData();
    window.addEventListener("storage", onStorage);
    window.addEventListener("kaizy-bookings-updated", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("kaizy-bookings-updated", onStorage);
    };
  }, [loadData]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    logout();
    router.replace("/login");
  };

  const handleDetectWorkerLocation = async () => {
    setDetectingLoc(true);
    const loc = await detectCurrentLocation();
    setDetectingLoc(false);
    if (loc.ok && loc.address) {
      setWorkerLocation(loc.address);
      setWorkerCoords({ lat: loc.lat, lng: loc.lng });
      saveWorkerLocation({ address: loc.address, lat: loc.lat, lng: loc.lng });
      addToast({
        type: "success",
        icon: "✓",
        title: "Current Location Updated",
        body: loc.address,
      });
    } else {
      addToast({
        type: "error",
        icon: "✕",
        title: "GPS Unavailable",
        body: loc.error || "Allow location permission in browser settings.",
      });
    }
  };

  if (userType === "hirer") {
    return <LoadingShell />;
  }

  const handleToggleOnline = async () => {
    const next = !isOnline;
    setIsOnline(next);
    setWorkerOnlineState(next);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(25);
    fetch("/api/workers/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOnline: next }),
    }).catch(() => {});
    addToast({
      type: next ? "success" : "info",
      icon: next ? "✓" : "⏸",
      title: next ? "You are Online" : "You are Offline",
      body: next ? "Ready to receive instant job requests." : "Paused incoming job alerts.",
    });
  };

  const handleAcceptRequest = (req: JobAlert) => {
    const created = createWorkflowBooking({
      trade: req.trade,
      tradeIcon: req.tradeIcon,
      problem: req.problem,
      mode: req.isEmergency ? "sos" : "scheduled",
      address: req.address,
      hirerName: req.hirerName,
      estimatedPrice: req.earnings,
    });
    setAvailableRequests((prev) => prev.filter((r) => r.id !== req.id));
    setAlertOverlay(null);
    loadData();
    addToast({
      type: "success",
      icon: "✓",
      title: `Job Accepted (${created.id})`,
      body: `Tap Start Travel when heading to ${req.hirerName}.`,
    });
  };

  const handleDeclineRequest = (id: string) => {
    setAvailableRequests((prev) => prev.filter((r) => r.id !== id));
    setAlertOverlay(null);
    addToast({
      type: "info",
      icon: "✕",
      title: "Request Declined",
      body: "No impact on your KaizyScore.",
    });
  };

  const handleStepUpdate = (b: WorkflowBooking, nextStatus: WorkflowBooking["status"], msg: string) => {
    updateWorkflowBooking(b.id, { status: nextStatus });
    loadData();
    addToast({
      type: "success",
      icon: "✓",
      title: msg,
      body: `Booking ${b.id}`,
    });
  };

  const handleSendQuote = () => {
    if (!quoteModalBooking) return;
    const labour = Math.max(100, Number(labourInput) || 0);
    const parts = Math.max(0, Number(partsInput) || 0);
    const fee = Math.round((labour + parts) * 0.1);
    const total = labour + parts + fee;
    const net = labour + parts - 5;

    updateWorkflowBooking(quoteModalBooking.id, {
      status: "quote_sent",
      labourCharge: labour,
      partsCost: parts,
      platformFee: fee,
      totalAmount: total,
      netToWorker: net,
      diagnosisNote: diagnosisInput.trim() || "On-site diagnosis completed",
    });
    setQuoteModalBooking(null);
    loadData();
    addToast({
      type: "success",
      icon: "✓",
      title: `Quote Sent (${formatPrice(total)})`,
      body: `Waiting for ${quoteModalBooking.hirerName} to approve.`,
    });
  };

  const handleVerifyOtpAndStart = (b: WorkflowBooking) => {
    const entered = (otpInputs[b.id] || "").trim();
    if (entered && entered !== b.otp) {
      addToast({
        type: "error",
        icon: "✕",
        title: "Incorrect Start OTP",
        body: `Expected OTP: ${b.otp} (shown on Owner Dashboard)`,
      });
      return;
    }
    handleStepUpdate(b, "in_progress", "Work Started");
  };

  const handleWithdraw = () => {
    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(upiId.trim())) {
      addToast({
        type: "error",
        icon: "✕",
        title: "Invalid UPI ID",
        body: "Enter a valid UPI ID like name@okaxis",
      });
      return;
    }
    setWithdrawnAmount((prev) => prev + totalNetEarnings);
    setShowWithdraw(false);
    addToast({
      type: "payment",
      icon: "✓",
      title: "UPI Payout Initiated",
      body: `${formatPrice(totalNetEarnings)} sent to ${upiId}`,
    });
  };

  const searchingBookings = bookings.filter((b) => b.status === "searching");
  const activeJobs = bookings.filter((b) => !["searching", "completed", "cancelled"].includes(b.status));
  const completedJobs = bookings.filter((b) => b.status === "completed");
  const baseEarned = completedJobs.reduce((sum, b) => sum + (b.netToWorker || 0), 0);
  const periodMultiplier = period === "today" ? 1 : period === "week" ? 4.5 : 18;
  const displayedEarnings = Math.max(0, Math.round(baseEarned * periodMultiplier) - withdrawnAmount);
  const totalNetEarnings = Math.max(0, baseEarned - withdrawnAmount);
  const workerName = (user?.name || "").split(" ")[0] || "Captain";

  return (
    <div className="min-h-screen pb-nav select-none" style={{ background: "var(--bg-0)" }}>
      {alertOverlay && (
        <JobAlertOverlay
          alert={alertOverlay}
          onAccept={() => handleAcceptRequest(alertOverlay)}
          onDecline={() => handleDeclineRequest(alertOverlay.id)}
        />
      )}

      {/* ── TOP HEADER ── */}
      <header className="px-4 pt-5 pb-4 border-b" style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-1"
              style={{ background: "var(--success-tint)", color: "var(--success)" }}
            >
              Worker Dashboard
            </span>
            <h1 className="text-[20px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
              Hello, {workerName} ⚡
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

        {/* Interactive Online/Offline + Current Location Pill Card */}
        <div
          className="mt-3 rounded-[16px] p-3.5 flex items-center justify-between gap-3 border"
          style={{
            background: isOnline ? "var(--success-tint)" : "var(--bg-2)",
            borderColor: isOnline ? "var(--success)" : "var(--border-1)",
          }}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-extrabold flex items-center gap-1.5" style={{ color: isOnline ? "var(--success)" : "var(--text-1)" }}>
              <span>{isOnline ? "✓ Online · Ready for Jobs" : "Offline · Alerts Paused"}</span>
            </p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <p className="text-[11px] truncate" style={{ color: "var(--text-2)" }}>
                📍 {workerLocation}
              </p>
              <button
                type="button"
                onClick={handleDetectWorkerLocation}
                disabled={detectingLoc}
                className="px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1"
                style={{ background: "var(--info-tint)", color: "var(--info)" }}
              >
                <LocateFixed size={11} />
                <span>{detectingLoc ? "Detecting..." : "Update GPS"}</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isOnline}
            aria-label="Toggle online availability"
            onClick={handleToggleOnline}
            className="w-[56px] h-[32px] rounded-full p-1 transition-colors duration-200 shrink-0 flex items-center"
            style={{ background: isOnline ? "var(--success)" : "var(--bg-3)" }}
          >
            <span
              className="w-6 h-6 rounded-full bg-white shadow motion-toggle"
              style={{ transform: isOnline ? "translateX(24px)" : "translateX(0px)" }}
            />
          </button>
        </div>
      </header>

      <div className="px-4 pt-5 space-y-6">
        {/* ── 1. ACTIVE JOB WORKFLOW (6-STATE) ── */}
        {activeJobs.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
                Active Orders ({activeJobs.length})
              </h2>
              <Link href="/worker/my-jobs" className="text-[12px] font-bold" style={{ color: "var(--brand)" }}>
                My Jobs →
              </Link>
            </div>
            {activeJobs.map((b) => (
              <div
                key={b.id}
                className="rounded-[20px] p-4 space-y-3 border"
                style={{ background: "var(--bg-2)", borderColor: "var(--brand)", boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-[14px] flex items-center justify-center text-[22px]" style={{ background: "var(--brand-tint)" }}>
                      {b.tradeIcon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
                        {b.problem}
                      </p>
                      <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                        {b.hirerName} · <span className="font-id">{b.id}</span>
                      </p>
                    </div>
                  </div>
                  <span className="font-syne text-[16px]" style={{ color: "var(--success)" }}>
                    {formatPrice(b.netToWorker)}
                  </span>
                </div>

                {/* Work Address, Landmark & Navigation */}
                <div
                  className="rounded-[14px] p-3 space-y-2 border"
                  style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}
                >
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="shrink-0 mt-0.5" style={{ color: "var(--info)" }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-bold" style={{ color: "var(--text-1)" }}>
                        {b.address}
                      </p>
                      {b.landmark && (
                        <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
                          Landmark: {b.landmark}
                        </p>
                      )}
                      {(() => {
                        const dist = calculateDistanceKm(workerCoords.lat, workerCoords.lng, b.lat, b.lng);
                        const km = dist ?? b.distanceKm;
                        const eta = dist !== null ? estimateEtaMins(dist) : b.etaMins;
                        return km ? (
                          <p className="text-[11px] font-semibold mt-0.5" style={{ color: "var(--info)" }}>
                            Est. {km} km from your location · ~{eta} mins drive
                          </p>
                        ) : (
                          <p className="text-[11px] font-semibold mt-0.5" style={{ color: "var(--text-3)" }}>
                            Tap Update GPS above to calculate exact km distance
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <a
                      href={getNavigationUrl(b.address, b.landmark)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1.5 text-[12px] font-extrabold"
                      style={{ background: "var(--info-tint)", color: "var(--info)" }}
                    >
                      <Navigation size={14} /> Navigate
                    </a>
                    <button
                      type="button"
                      onClick={() => setChatBooking(b)}
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1.5 text-[12px] font-extrabold"
                      style={{ background: "var(--brand-tint)", color: "var(--brand)" }}
                    >
                      <MessageSquare size={14} /> Chat / Pin
                    </button>
                    <a
                      href={`tel:${(b.hirerPhone || "+919003360493").replace(/\s+/g, "")}`}
                      className="min-h-[40px] rounded-[10px] px-2 flex items-center justify-center gap-1.5 text-[12px] font-extrabold"
                      style={{ background: "var(--success-tint)", color: "var(--success)" }}
                    >
                      <Phone size={14} /> Call
                    </a>
                  </div>
                </div>

                {/* Stage-specific interactive controls */}
                {b.status === "accepted" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => handleStepUpdate(b, "en_route", "On the Way")}>
                      <ArrowRight size={16} /> Start Travel
                    </Button>
                    <Button variant="success" onClick={() => handleStepUpdate(b, "in_progress", "Work Started")}>
                      <Check size={16} /> Start Work Now
                    </Button>
                  </div>
                )}

                {b.status === "en_route" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => handleStepUpdate(b, "arrived", "Arrived at Site")}>
                      <MapPin size={16} /> Mark Arrived
                    </Button>
                    <Button variant="success" onClick={() => handleStepUpdate(b, "in_progress", "Work Started")}>
                      <Check size={16} /> Start Work Now
                    </Button>
                  </div>
                )}

                {b.status === "arrived" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setLabourInput(String(b.labourCharge || 350));
                        setPartsInput(String(b.partsCost || 0));
                        setQuoteModalBooking(b);
                      }}
                    >
                      Send Quote
                    </Button>
                    <Button variant="success" onClick={() => handleStepUpdate(b, "in_progress", "Work Started")}>
                      <Check size={16} /> Start Work Now
                    </Button>
                  </div>
                )}

                {b.status === "quote_sent" && (
                  <div className="space-y-2">
                    <div className="rounded-[12px] p-3 text-[12px] font-bold text-center animate-pulse" style={{ background: "var(--warning-tint)", color: "var(--warning)" }}>
                      ⏳ Waiting for {b.hirerName} to approve quote ({formatPrice(b.totalAmount)})
                    </div>
                    <Button variant="secondary" fullWidth onClick={() => handleStepUpdate(b, "quote_approved", "Customer Approved Quote")}>
                      Simulate Customer Approval →
                    </Button>
                  </div>
                )}

                {b.status === "quote_approved" && (
                  <div className="space-y-2">
                    <Input
                      label={`Enter Customer Start OTP (Hint: ${b.otp})`}
                      placeholder="4-digit OTP"
                      value={otpInputs[b.id] || ""}
                      onChange={(e) => setOtpInputs((prev) => ({ ...prev, [b.id]: e.target.value }))}
                    />
                    <Button variant="success" fullWidth onClick={() => handleVerifyOtpAndStart(b)}>
                      <Check size={18} /> Verify OTP &amp; Start Work
                    </Button>
                  </div>
                )}

                {b.status === "in_progress" && (
                  <Button variant="success" fullWidth onClick={() => handleStepUpdate(b, "completed", "Job Completed & Payout Credited!")}>
                    <Check size={18} /> Mark Job Complete (+{formatPrice(b.netToWorker)})
                  </Button>
                )}
              </div>
            ))}
          </section>
        )}

        {/* ── 2. INCOMING JOB REQUESTS & SOS SIMULATOR ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
              Incoming Requests
            </h2>
            <button
              type="button"
              onClick={() => setAlertOverlay(SAMPLE_REQUESTS[0])}
              className="px-3 py-1.5 rounded-[10px] text-[12px] font-extrabold active:scale-95"
              style={{ background: "var(--danger-tint)", color: "var(--danger)" }}
            >
              <Zap size={12} className="inline mr-1" />
              Test SOS Takeover
            </button>
          </div>

          {!isOnline ? (
            <EmptyState
              variant="no_workers_online"
              message="Go Online above to see live job requests near you."
              actionLabel="Go Online Now"
              onAction={handleToggleOnline}
            />
          ) : searchingBookings.length === 0 && availableRequests.length === 0 ? (
            <EmptyState
              variant="no_bookings"
              message="All current requests handled! Tap Test SOS Takeover to preview another."
              actionLabel="Reload Requests"
              onAction={() => setAvailableRequests(SAMPLE_REQUESTS)}
            />
          ) : (
            <div className="space-y-3">
              {/* Live Owner Dispatched Requests (with full details, location & images) */}
              {searchingBookings.map((sb) => (
                <div
                  key={sb.id}
                  className="rounded-[18px] p-4 space-y-3 border"
                  style={{ background: "var(--bg-2)", borderColor: sb.mode === "sos" ? "var(--danger)" : "var(--brand)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[26px]">{sb.tradeIcon}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-[14px] font-extrabold" style={{ color: "var(--text-1)" }}>
                            {sb.problem}
                          </p>
                          <Chip variant="status" tone={sb.mode === "sos" ? "danger" : "brand"}>
                            {sb.mode === "sos" ? "LIVE SOS" : sb.scheduledSlot || "Scheduled"}
                          </Chip>
                        </div>
                        <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                          {sb.hirerName} · <span className="font-id">{sb.id}</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-syne text-[18px] shrink-0" style={{ color: "var(--success)" }}>
                      {formatPrice(sb.netToWorker)}
                    </span>
                  </div>

                  {sb.description && (
                    <p className="text-[12px] rounded-[10px] p-2.5" style={{ background: "var(--bg-1)", color: "var(--text-2)" }}>
                      📝 {sb.description}
                    </p>
                  )}

                  <div className="rounded-[12px] p-2.5 flex items-center justify-between gap-2 text-[12px]" style={{ background: "var(--bg-1)" }}>
                    <div className="min-w-0">
                      <p className="font-bold truncate" style={{ color: "var(--text-1)" }}>
                        📍 {sb.address}
                      </p>
                      {sb.landmark && (
                        <p className="text-[11px] truncate" style={{ color: "var(--text-3)" }}>
                          Landmark: {sb.landmark}
                        </p>
                      )}
                      {(() => {
                        const dist = calculateDistanceKm(workerCoords.lat, workerCoords.lng, sb.lat, sb.lng);
                        const km = dist ?? sb.distanceKm;
                        const eta = dist !== null ? estimateEtaMins(dist) : sb.etaMins;
                        return km ? (
                          <p className="text-[11px] font-semibold mt-0.5" style={{ color: "var(--info)" }}>
                            Est. {km} km away · ~{eta} mins
                          </p>
                        ) : null;
                      })()}
                    </div>
                    <a
                      href={getNavigationUrl(sb.address, sb.landmark, sb.lat, sb.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-[8px] text-[11px] font-bold shrink-0"
                      style={{ background: "var(--info-tint)", color: "var(--info)" }}
                    >
                      Preview Route
                    </a>
                  </div>

                  {sb.images && sb.images.length > 0 && (
                    <div className="flex gap-2">
                      {sb.images.map((img, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={i}
                          src={img}
                          alt={`Work photo ${i + 1}`}
                          className="w-16 h-16 rounded-[10px] object-cover border"
                          style={{ borderColor: "var(--border-1)" }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => handleStepUpdate(sb, "cancelled", "Request Declined")}
                      style={{ color: "var(--danger)" }}
                    >
                      ✕ Decline
                    </Button>
                    <Button
                      variant="success"
                      onClick={() => handleStepUpdate(sb, "accepted", `Accepted ${sb.id}`)}
                      className="flex-1"
                    >
                      ✓ Accept Work
                    </Button>
                  </div>
                </div>
              ))}

              {/* Sample Incoming Requests */}
              {availableRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-[18px] p-4 space-y-3 border"
                  style={{ background: "var(--bg-2)", borderColor: req.isEmergency ? "var(--danger)" : "var(--border-1)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[26px]">{req.tradeIcon}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-[14px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
                            {req.problem}
                          </p>
                          {req.isEmergency && (
                            <Chip variant="status" tone="danger">SOS</Chip>
                          )}
                        </div>
                        <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                          {req.hirerName} · ★ {req.hirerRating} · {req.distance} km ({req.eta} min)
                        </p>
                      </div>
                    </div>
                    <span className="font-syne text-[18px] shrink-0" style={{ color: "var(--success)" }}>
                      {formatPrice(req.earnings)}
                    </span>
                  </div>
                  <div className="rounded-[12px] p-2.5 flex items-center justify-between gap-2 text-[12px]" style={{ background: "var(--bg-1)" }}>
                    <p className="font-bold truncate" style={{ color: "var(--text-1)" }}>
                      📍 {req.address} · Est. {req.duration}
                    </p>
                    <a
                      href={getNavigationUrl(req.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-[8px] text-[11px] font-bold shrink-0"
                      style={{ background: "var(--info-tint)", color: "var(--info)" }}
                    >
                      Preview Route
                    </a>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => handleDeclineRequest(req.id)} style={{ color: "var(--danger)" }}>
                      ✕ Decline
                    </Button>
                    <Button variant="success" onClick={() => handleAcceptRequest(req)} className="flex-1">
                      ✓ Accept Work
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── 3. EARNINGS & INSTANT UPI PAYOUT ── */}
        <section
          className="rounded-[22px] p-4 space-y-4 border"
          style={{ background: "var(--bg-1)", borderColor: "var(--border-1)", boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet size={20} style={{ color: "var(--brand)" }} />
              <h2 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
                Earnings
              </h2>
            </div>
            <div className="flex gap-1 p-1 rounded-[12px]" style={{ background: "var(--bg-2)" }}>
              {(["today", "week", "month"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className="px-2.5 py-1 rounded-[9px] text-[11px] font-bold capitalize transition-all"
                  style={{
                    background: period === p ? "var(--brand)" : "transparent",
                    color: period === p ? "#FFFFFF" : "var(--text-2)",
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                Net Payout ({period})
              </p>
              <p className="text-[36px] font-syne leading-tight" style={{ color: "var(--success)" }}>
                {displayedEarnings > 0 ? formatPrice(displayedEarnings) : "₹0"}
              </p>
              <p className="text-[12px]" style={{ color: "var(--text-2)" }}>
                {completedJobs.length} completed jobs · 0% hidden fees
              </p>
            </div>
            <Button
              variant="primary"
              disabled={totalNetEarnings <= 0}
              onClick={() => setShowWithdraw(true)}
            >
              Withdraw UPI
            </Button>
          </div>
        </section>

        {/* ── 4. KAIZYSCORE & QUICK LINKS ── */}
        <section className="grid grid-cols-2 gap-2.5">
          <Link
            href="/kaizy-score"
            className="rounded-[18px] p-4 border space-y-1 active:scale-[0.97]"
            style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <Award size={18} style={{ color: "var(--warning)" }} />
              <span className="text-[12px] font-bold" style={{ color: "var(--text-2)" }}>KaizyScore</span>
            </div>
            <p className="text-[26px] font-syne" style={{ color: "var(--text-1)" }}>
              {760 + completedJobs.length * 10}
            </p>
            <p className="text-[11px]" style={{ color: "var(--success)" }}>Loan &amp; Pro Eligible</p>
          </Link>

          <Link
            href="/onboarding/worker/selfie"
            className="rounded-[18px] p-4 border space-y-1 active:scale-[0.97]"
            style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
          >
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={18} style={{ color: "var(--brand)" }} />
              <span className="text-[12px] font-bold" style={{ color: "var(--text-2)" }}>Worker Onboarding</span>
            </div>
            <p className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
              KaazyPassport Setup
            </p>
            <p className="text-[11px]" style={{ color: "var(--text-3)" }}>Selfie, Trade, Pricing &amp; UPI</p>
          </Link>
        </section>
      </div>

      {/* ── DIAGNOSIS QUOTE BUILDER MODAL ── */}
      {quoteModalBooking && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[440px] rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <h3 className="text-[17px] font-extrabold" style={{ color: "var(--text-1)" }}>
              Build On-Site Diagnosis Quote
            </h3>
            <Input
              label="Labour Charge (₹)"
              type="number"
              value={labourInput}
              onChange={(e) => setLabourInput(e.target.value)}
            />
            <Input
              label="Parts Cost (₹)"
              type="number"
              value={partsInput}
              onChange={(e) => setPartsInput(e.target.value)}
            />
            <Input
              label="Diagnosis Note"
              value={diagnosisInput}
              onChange={(e) => setDiagnosisInput(e.target.value)}
              onVoiceResult={(txt) => setDiagnosisInput(txt)}
            />
            <div className="flex gap-2.5">
              <Button variant="secondary" onClick={() => setQuoteModalBooking(null)} className="w-[35%]">
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSendQuote} className="flex-1">
                Send Quote →
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── WITHDRAW UPI MODAL ── */}
      {showWithdraw && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: "rgba(0,0,0,0.72)" }}>
          <div
            className="w-full max-w-[440px] rounded-[24px] p-5 space-y-4 border motion-sheet"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
          >
            <h3 className="text-[17px] font-extrabold" style={{ color: "var(--text-1)" }}>
              Withdraw {formatPrice(totalNetEarnings)} via UPI
            </h3>
            <Input
              label="UPI ID"
              placeholder="yourname@okaxis"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
            <div className="flex gap-2.5">
              <Button variant="secondary" onClick={() => setShowWithdraw(false)} className="w-[35%]">
                Cancel
              </Button>
              <Button variant="success" onClick={handleWithdraw} className="flex-1">
                ✓ Transfer Now
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* ── CHAT & LOCATION SHARE DRAWER ── */}
      {chatBooking && (
        <ChatDrawer
          bookingId={chatBooking.id}
          role="worker"
          senderName={workerName}
          counterpartyName={chatBooking.hirerName}
          counterpartyPhone={chatBooking.hirerPhone}
          address={chatBooking.address}
          landmark={chatBooking.landmark}
          onClose={() => setChatBooking(null)}
        />
      )}
    </div>
  );
}
