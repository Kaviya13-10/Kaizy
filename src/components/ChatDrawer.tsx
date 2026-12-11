"use client";

import { useState, useEffect, useRef } from "react";
import {
  WorkflowChatMessage,
  getChatMessages,
  sendChatMessage,
  getNavigationUrl,
} from "@/lib/workflow-store";
import { Button, Input } from "@/components/ui";
import { X, Send, MapPin, Navigation, Phone } from "lucide-react";

interface ChatDrawerProps {
  bookingId: string;
  role: "worker" | "hirer";
  senderName: string;
  counterpartyName: string;
  counterpartyPhone?: string;
  address: string;
  landmark?: string;
  onClose: () => void;
}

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

export default function ChatDrawer({
  bookingId,
  role,
  senderName,
  counterpartyName,
  counterpartyPhone,
  address,
  landmark,
  onClose,
}: ChatDrawerProps) {
  const [messages, setMessages] = useState<WorkflowChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sharingLoc, setSharingLoc] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(getChatMessages(bookingId));
    const onStorage = () => setMessages(getChatMessages(bookingId));
    window.addEventListener("storage", onStorage);
    window.addEventListener("kaizy-chat-updated", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("kaizy-chat-updated", onStorage);
    };
  }, [bookingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendText = (msgText?: string) => {
    const clean = (msgText ?? text).trim();
    if (!clean) return;
    const updated = sendChatMessage(bookingId, {
      senderRole: role,
      senderName,
      type: "text",
      text: clean,
    });
    setMessages(updated);
    if (!msgText) setText("");
  };

  const handleShareLocation = () => {
    setSharingLoc(true);
    const pushLocation = (label: string, mapsUrl: string) => {
      const updated = sendChatMessage(bookingId, {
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

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const url = `https://www.google.com/maps/search/?api=1&query=${pos.coords.latitude},${pos.coords.longitude}`;
          pushLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (Live Pin)`, url);
        },
        () => {
          const label = landmark ? `${address} (${landmark})` : address;
          pushLocation(label, getNavigationUrl(address, landmark));
        },
        { timeout: 3500 }
      );
    } else {
      const label = landmark ? `${address} (${landmark})` : address;
      pushLocation(label, getNavigationUrl(address, landmark));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4"
      style={{ background: "rgba(0,0,0,0.72)" }}
    >
      <div
        className="w-full max-w-[460px] h-[82vh] rounded-t-[28px] sm:rounded-[24px] flex flex-col border motion-sheet overflow-hidden"
        style={{ background: "var(--bg-1)", borderColor: "var(--border-2)" }}
      >
        {/* Header */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between gap-2 shrink-0"
          style={{ background: "var(--bg-2)", borderColor: "var(--border-1)" }}
        >
          <div className="min-w-0">
            <h3 className="text-[15px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
              Chat with {counterpartyName}
            </h3>
            <p className="text-[11px] truncate" style={{ color: "var(--text-3)" }}>
              {bookingId} · {address}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={getNavigationUrl(address, landmark)}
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
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="w-10 h-10 rounded-[12px] flex items-center justify-center"
              style={{ background: "var(--bg-3)", color: "var(--text-1)" }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 gap-2">
              <p className="text-[13px] font-bold" style={{ color: "var(--text-2)" }}>
                Start coordinating with {counterpartyName}
              </p>
              <p className="text-[12px]" style={{ color: "var(--text-3)" }}>
                Use quick replies below or share your exact location pin.
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.senderRole === role;
              return (
                <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                  <div
                    className="max-w-[82%] rounded-[16px] px-3.5 py-2.5 space-y-1.5"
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
                    <p
                      className="text-[10px] text-right opacity-75"
                    >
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
          className="px-3 pt-2.5 pb-1 border-t flex items-center gap-1.5 overflow-x-auto shrink-0"
          style={{ borderColor: "var(--border-1)" }}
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

        {/* Input Bar */}
        <div className="p-3 flex items-center gap-2 shrink-0" style={{ background: "var(--bg-1)" }}>
          <div className="flex-1">
            <Input
              placeholder="Type a message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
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
      </div>
    </div>
  );
}
