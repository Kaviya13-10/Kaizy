"use client";

import React from "react";
import Button from "./Button";
import { Wrench, ClipboardList, Bell, Star, Camera, MessageSquare, type LucideIcon } from "lucide-react";

export type EmptyStateVariant =
  | "no_workers_online"
  | "no_bookings"
  | "no_notifications"
  | "no_reviews"
  | "no_portfolio_photos"
  | "no_messages";

const EMPTY_PRESETS: Record<
  EmptyStateVariant,
  { Icon: LucideIcon; message: string; actionLabel: string }
> = {
  no_workers_online: {
    Icon: Wrench,
    message: "No verified workers are online near you right now.",
    actionLabel: "Browse Later Slots",
  },
  no_bookings: {
    Icon: ClipboardList,
    message: "You don't have any bookings yet.",
    actionLabel: "Find a Worker",
  },
  no_notifications: {
    Icon: Bell,
    message: "You're all caught up — no new notifications.",
    actionLabel: "Back to Home",
  },
  no_reviews: {
    Icon: Star,
    message: "No reviews yet for this profile.",
    actionLabel: "Book Now",
  },
  no_portfolio_photos: {
    Icon: Camera,
    message: "No portfolio work photos uploaded yet.",
    actionLabel: "View Pricing",
  },
  no_messages: {
    Icon: MessageSquare,
    message: "No messages yet. Say hello to coordinate details.",
    actionLabel: "Send Greeting",
  },
};

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  icon?: React.ReactNode;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function EmptyState({
  variant = "no_bookings",
  icon,
  message,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateProps) {
  const preset = EMPTY_PRESETS[variant];
  const { Icon } = preset;
  const displayMessage = message || preset.message;
  const displayAction = actionLabel || preset.actionLabel;

  return (
    <div
      className={`w-full rounded-[20px] p-6 flex flex-col items-center justify-center text-center gap-3 ${className}`}
      style={{
        background: "var(--bg-2)",
        border: "1px solid var(--border-1)",
      }}
    >
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{
          background: "var(--brand-tint)",
          border: "1px solid var(--border-2)",
          color: "var(--brand)",
        }}
        aria-hidden="true"
      >
        {icon || <Icon size={24} strokeWidth={1.8} />}
      </div>
      <p className="text-[14px] font-semibold max-w-[260px]" style={{ color: "var(--text-2)" }}>
        {displayMessage}
      </p>
      {onAction && (
        <Button variant="secondary" onClick={onAction} className="mt-1">
          {displayAction}
        </Button>
      )}
    </div>
  );
}
