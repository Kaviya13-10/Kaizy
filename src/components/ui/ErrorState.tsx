"use client";

import React from "react";
import Button from "./Button";
import { X, Check } from "lucide-react";

export type ErrorStateVariant =
  | "no_internet"
  | "gps_failed"
  | "payment_failed"
  | "worker_cancelled"
  | "otp_wrong"
  | "otp_expired"
  | "otp_blocked"
  | "slot_unavailable"
  | "upi_not_found"
  | "session_expired"
  | "generic";

interface ErrorPreset {
  title: string;
  guidance: string;
  actionLabel: string;
  noMoneyCharged?: boolean;
}

const ERROR_PRESETS: Record<ErrorStateVariant, ErrorPreset> = {
  no_internet: {
    title: "No internet connection",
    guidance: "Check your mobile data or Wi-Fi and try again.",
    actionLabel: "Retry",
  },
  gps_failed: {
    title: "Couldn't detect your GPS location",
    guidance: "Enable location permission or type your landmark manually.",
    actionLabel: "Enter Address",
  },
  payment_failed: {
    title: "Payment did not go through",
    guidance: "Try another UPI app or pay directly on completion.",
    actionLabel: "Try Again",
    noMoneyCharged: true,
  },
  worker_cancelled: {
    title: "Worker had to cancel",
    guidance: "We can dispatch another nearby verified worker right away.",
    actionLabel: "Find Another Worker",
    noMoneyCharged: true,
  },
  otp_wrong: {
    title: "Incorrect OTP entered",
    guidance: "Check the 6-digit code sent to your WhatsApp and re-enter.",
    actionLabel: "Clear & Retry",
  },
  otp_expired: {
    title: "This OTP has expired",
    guidance: "Request a fresh 6-digit code to continue.",
    actionLabel: "Resend OTP",
  },
  otp_blocked: {
    title: "Too many wrong OTP attempts",
    guidance: "Please wait a moment and request a new OTP.",
    actionLabel: "Request New OTP",
  },
  slot_unavailable: {
    title: "That time slot was just taken",
    guidance: "Pick the next available slot or another nearby worker.",
    actionLabel: "Choose Another Slot",
    noMoneyCharged: true,
  },
  upi_not_found: {
    title: "UPI ID not found",
    guidance: "Double-check your UPI handle (e.g. name@okaxis) and retry.",
    actionLabel: "Check UPI ID",
  },
  session_expired: {
    title: "Your session expired",
    guidance: "Verify your phone number again to keep your account secure.",
    actionLabel: "Sign In Again",
  },
  generic: {
    title: "Something went wrong",
    guidance: "Please try again in a few seconds.",
    actionLabel: "Try Again",
    noMoneyCharged: true,
  },
};

export interface ErrorStateProps {
  variant?: ErrorStateVariant;
  title?: string;
  guidance?: string;
  actionLabel?: string;
  noMoneyCharged?: boolean;
  onAction?: () => void;
  className?: string;
}

export default function ErrorState({
  variant = "generic",
  title,
  guidance,
  actionLabel,
  noMoneyCharged,
  onAction,
  className = "",
}: ErrorStateProps) {
  const preset = ERROR_PRESETS[variant];
  const showNoCharge = noMoneyCharged ?? preset.noMoneyCharged ?? false;

  return (
    <div
      role="alert"
      className={`w-full rounded-[20px] p-5 flex flex-col items-center text-center gap-2.5 ${className}`}
      style={{
        background: "var(--danger-tint)",
        border: "1.5px solid var(--danger)",
      }}
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-white"
        style={{ background: "var(--danger)" }}
        aria-hidden="true"
      >
        <X size={24} strokeWidth={2.2} />
      </div>
      <h3 className="text-[16px] font-extrabold" style={{ color: "var(--text-1)" }}>
        {title || preset.title}
      </h3>
      <p className="text-[13px] max-w-[280px]" style={{ color: "var(--text-2)" }}>
        {guidance || preset.guidance}
      </p>
      {showNoCharge && (
        <p
          className="text-[12px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1"
          style={{ background: "var(--success-tint)", color: "var(--success)" }}
        >
          <Check size={14} strokeWidth={2.4} aria-hidden="true" />
          <span>No money was charged</span>
        </p>
      )}
      {onAction && (
        <Button variant="danger" onClick={onAction} className="mt-1 w-full max-w-[240px]">
          {actionLabel || preset.actionLabel}
        </Button>
      )}
    </div>
  );
}
