"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/stores/AuthStore";
import {
  WorkflowBooking,
  WorkflowChatMessage,
  getWorkflowBookings,
  getChatMessages,
  sendChatMessage,
  getNavigationUrl,
  detectCurrentLocation,
} from "@/lib/workflow-store";
import { Button, Input, Chip, EmptyState } from "@/components/ui";
import { ArrowLeft, MapPin, Navigation, Phone, Send } from "lucide-react";

const QUICK_REPLIES: Record<"worker" | "hirer", string[]> = {
  worker: [
    "On my way now",
    "Reached near gate",
    "Please share exact landmark",
    "Bringing spare parts",
  ],
  hirer: [
    "Come to main gate",
    "2nd floor, ring bell",
    "Call when you reach",
    "How many mins away?",
  ],
};

function ChatPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramBookingId = searchParams.get("bookingId");
  const { user, userType, loading: authLoading } = useAuth();

  const role: "worker" | "hirer" = userType === "worker" ? "worker" : "hirer";
  const senderName = user?.name || (role === "worker" ? "Kaizy Captain" : "Home Owner");

  const [bookings, setBookings] = useState<WorkflowBooking[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(paramBookingId);
  const [messages, setMessages] = useState<WorkflowChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sharingLoc, setSharingLoc] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    const loadBookings = () => {
      const all = getWorkflowBookings().filter((b) => b.status !== "cancelled");
      setBookings(all);
      if (all.length > 0 && (!selectedId || !all.some((b) => b.id === selectedId))) {
        setSelectedId(paramBookingId && all.some((b) => b.id === paramBookingId) ? paramBookingId : all[0].id);
      }
    };
    loadBookings();
    window.addEventListener("storage", loadBookings);
    window.addEventListener("kaizy-bookings-updated", loadBookings);
    return () => {
      window.removeEventListener("storage", loadBookings);
      window.removeEventListener("kaizy-bookings-updated", loadBookings);
    };
  }, [paramBookingId, selectedId]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    const loadMsgs = () => setMessages(getChatMessages(selectedId));
    loadMsgs();
    window.addEventListener("storage", loadMsgs);
    window.addEventListener("kaizy-chat-updated", loadMsgs);
    return () => {
      window.removeEventListener("storage", loadMsgs);
      window.removeEventListener("kaizy-chat-updated", loadMsgs);
    };
  }, [selectedId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeBooking = bookings.find((b) => b.id === selectedId) || null;
  const counterpartyName = activeBooking
    ? role === "worker"
      ? activeBooking.hirerName
      : activeBooking.workerName
    : "Contact";
  const counterpartyPhone = activeBooking
    ? role === "worker"
      ? activeBooking.hirerPhone
      : activeBooking.workerPhone
    : undefined;

  const handleSendText = (msgText?: string) => {
    if (!activeBooking) return;
    const clean = (msgText ?? input).trim();
    if (!clean) return;
    const updated = sendChatMessage(activeBooking.id, {
      senderRole: role,
      senderName,
      type: "text",
      text: clean,
    });
    setMessages(updated);
    if (!msgText) setInput("");
  };

  const handleShareLocation = async () => {
    if (!activeBooking) return;
    setSharingLoc(true);
    const loc = await detectCurrentLocation();
    const label = loc.ok && loc.address
      ? loc.address
      : activeBooking.landmark
      ? `${activeBooking.address} (${activeBooking.landmark})`
      : activeBooking.address;
    const mapsUrl = loc.ok && typeof loc.lat === "number" && typeof loc.lng === "number"
      ? `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`
      : getNavigationUrl(activeBooking.address, activeBooking.landmark, activeBooking.lat, activeBooking.lng);

    const updated = sendChatMessage(activeBooking.id, {
      senderRole: role,
      senderName,
      type: "location",
      text: `Shared location: ${label}`,
      locationLabel: label,
      mapsUrl,
    });
    setMessages(updated);
    setSharingLoc(false);
  };

  const homeHref = role === "worker" ? "/dashboard/worker" : "/dashboard/hirer";

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-0)" }}>
      {/* Header */}
      <header
        className="px-4 py-3.5 border-b sticky top-0 z-30 flex items-center justify-between gap-2"
        style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href={homeHref}
            aria-label="Back to dashboard"
            className="w-10 h-10 rounded-[12px] flex items-center justify-center border shrink-0"
            style={{ background: "var(--bg-2)", borderColor: "var(--border-1)", color: "var(--text-1)" }}
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-[16px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
              {activeBooking ? `Chat with ${counterpartyName}` : "Messages"}
            </h1>
            <p className="text-[11px] truncate" style={{ color: "var(--text-3)" }}>
              {activeBooking ? `${activeBooking.problem} · ${activeBooking.id}` : "Select a booking to coordinate"}
            </p>
          </div>
        </div>

        {activeBooking && (
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={getNavigationUrl(activeBooking.address, activeBooking.landmark, activeBooking.lat, activeBooking.lng)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Navigate in Google Maps"
              className="w-10 h-10 rounded-[12px] flex items-center justify-center"
              style={{ background: "var(--info-tint)", color: "var(--info)" }}
            >
              <Navigation size={18} />
            </a>
            {counterpartyPhone && (
              <a
                href={`tel:${counterpartyPhone.replace(/\s+/g, "")}`}
                aria-label="Call"
                className="w-10 h-10 rounded-[12px] flex items-center justify-center"
                style={{ background: "var(--success-tint)", color: "var(--success)" }}
              >
                <Phone size={18} />
              </a>
            )}
          </div>
        )}
      </header>

      {/* Booking Thread Switcher */}
      {bookings.length > 1 && (
        <div className="px-4 py-2.5 border-b flex gap-2 overflow-x-auto" style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}>
          {bookings.map((b) => (
            <Chip
              key={b.id}
              variant="filter"
              active={b.id === selectedId}
              onClick={() => setSelectedId(b.id)}
            >
              {b.tradeIcon} {role === "worker" ? b.hirerName : b.workerName} ({b.id})
            </Chip>
          ))}
        </div>
      )}

      {/* Body */}
      {!activeBooking ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <EmptyState
            variant="no_messages"
            message="No active bookings to chat in yet. Book or accept a job first."
            actionLabel="Go to Dashboard"
            onAction={() => router.push(homeHref)}
          />
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="py-12 text-center space-y-1.5">
                <p className="text-[14px] font-bold" style={{ color: "var(--text-2)" }}>
                  No messages yet with {counterpartyName}
                </p>
                <p className="text-[12px]" style={{ color: "var(--text-3)" }}>
                  Send a quick reply or share your location pin below.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isMine = m.senderRole === role;
                return (
                  <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                    <div
                      className="max-w-[80%] rounded-[16px] px-3.5 py-2.5 space-y-1.5"
                      style={{
                        background: isMine ? "var(--brand)" : "var(--bg-2)",
                        color: isMine ? "#FFFFFF" : "var(--text-1)",
                        border: isMine ? "none" : "1px solid var(--border-1)",
                      }}
                    >
                      {m.type === "location" ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[12px] font-extrabold">
                            <MapPin size={14} />
                            <span>Location Shared</span>
                          </div>
                          <p className="text-[12px] opacity-90">{m.locationLabel}</p>
                          {m.mapsUrl && (
                            <a
                              href={m.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-extrabold"
                              style={{
                                background: isMine ? "rgba(255,255,255,0.2)" : "var(--info-tint)",
                                color: isMine ? "#FFFFFF" : "var(--info)",
                              }}
                            >
                              <Navigation size={12} /> Open in Maps →
                            </a>
                          )}
                        </div>
                      ) : (
                        <p className="text-[13px] leading-snug">{m.text}</p>
                      )}
                      <p className="text-[10px] text-right opacity-75">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Replies + Location Share */}
          <div
            className="px-3 pt-2.5 pb-1.5 border-t flex items-center gap-1.5 overflow-x-auto"
            style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}
          >
            <button
              type="button"
              onClick={handleShareLocation}
              disabled={sharingLoc}
              className="px-3 py-1.5 rounded-full text-[11px] font-extrabold shrink-0 inline-flex items-center gap-1 active:scale-95"
              style={{ background: "var(--info-tint)", color: "var(--info)", border: "1px solid var(--info)" }}
            >
              <MapPin size={13} />
              <span>{sharingLoc ? "Sharing..." : "Share Location"}</span>
            </button>
            {QUICK_REPLIES[role].map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => handleSendText(qr)}
                className="px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 active:scale-95"
                style={{ background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border-1)" }}
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Message Input */}
          <div className="p-3 flex items-center gap-2 border-t" style={{ background: "var(--bg-1)", borderColor: "var(--border-1)" }}>
            <div className="flex-1">
              <Input
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
              />
            </div>
            <Button
              variant="icon"
              aria-label="Send message"
              onClick={() => handleSendText()}
              style={{ background: "var(--brand)", color: "#FFFFFF", border: "none" }}
            >
              <Send size={18} />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatPageContent />
    </Suspense>
  );
}
