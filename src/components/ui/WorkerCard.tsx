"use client";

import React from "react";
import UserAvatar from "@/components/UserAvatar";
import { WorkerCardSkeleton, WorkerListSkeleton } from "@/components/Skeletons";
import { formatPrice } from "@/lib/formatters";

export interface WorkerCardProps {
  variant?: "horizontal" | "full-width";
  state?: "default" | "selected" | "best-match";
  loading?: boolean;
  name: string;
  trade: string;
  tradeIcon?: string;
  photoUrl?: string | null;
  rating?: number;
  distanceKm?: number | string;
  startingPrice?: number | null;
  availabilityText?: string;
  verified?: boolean;
  onSelect?: () => void;
  onAction?: () => void;
  actionLabel?: string;
}

export default function WorkerCard({
  variant = "horizontal",
  state = "default",
  loading = false,
  name,
  trade,
  tradeIcon = "⚡",
  photoUrl,
  rating = 4.8,
  distanceKm,
  startingPrice,
  availabilityText,
  verified = false,
  onSelect,
  onAction,
  actionLabel = "Book",
}: WorkerCardProps) {
  if (loading) {
    return variant === "horizontal" ? <WorkerCardSkeleton /> : <WorkerListSkeleton />;
  }

  const isSelected = state === "selected";
  const isBestMatch = state === "best-match";

  const borderStyle = isSelected
    ? "2px solid var(--brand)"
    : isBestMatch
    ? "1.5px solid var(--success)"
    : "1px solid var(--border-1)";

  if (variant === "full-width") {
    return (
      <div
        onClick={onSelect}
        role={onSelect ? "button" : undefined}
        tabIndex={onSelect ? 0 : undefined}
        className="w-full min-h-[88px] rounded-[16px] p-3.5 flex items-center gap-3.5 transition-all active:scale-[0.98] relative"
        style={{
          background: isSelected ? "var(--brand-tint)" : "var(--bg-card)",
          border: borderStyle,
          boxShadow: "var(--shadow-card)",
        }}
      >
        {isBestMatch && (
          <span
            className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white"
            style={{ background: "var(--success)" }}
          >
            ✓ Best Match
          </span>
        )}
        <UserAvatar src={photoUrl} name={name} size={52} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
              {name}
            </span>
            {verified && (
              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: "var(--success-tint)", color: "var(--success)" }}>
                ✓
              </span>
            )}
          </div>
          <p className="text-[12px] truncate" style={{ color: "var(--text-2)" }}>
            {tradeIcon} {trade} {distanceKm !== undefined ? `· ${distanceKm} km` : ""}
          </p>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] font-bold">
            <span style={{ color: "var(--warning)" }}>★ {rating.toFixed(1)}</span>
            {availabilityText && <span style={{ color: "var(--text-3)" }}>· {availabilityText}</span>}
          </div>
        </div>
        <div className="text-right shrink-0 flex flex-col items-end gap-1">
          <span className="text-[15px] font-syne" style={{ color: "var(--text-1)" }}>
            {formatPrice(startingPrice)}
          </span>
          {onAction && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className="px-3 py-1.5 min-h-[36px] rounded-[10px] text-[12px] font-extrabold text-white active:scale-95"
              style={{ background: "var(--brand)" }}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      className="shrink-0 w-[168px] min-h-[200px] rounded-[18px] p-3 flex flex-col justify-between transition-all active:scale-[0.98] relative"
      style={{
        background: isSelected ? "var(--brand-tint)" : "var(--bg-card)",
        border: borderStyle,
        boxShadow: "var(--shadow-card)",
      }}
    >
      {isBestMatch && (
        <span
          className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white"
          style={{ background: "var(--success)" }}
        >
          ✓ Best Match
        </span>
      )}
      <div className="flex items-center gap-2.5">
        <UserAvatar src={photoUrl} name={name} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-extrabold truncate" style={{ color: "var(--text-1)" }}>
            {name}
          </p>
          <p className="text-[11px] truncate" style={{ color: "var(--text-2)" }}>
            {tradeIcon} {trade}
          </p>
        </div>
      </div>

      <div className="space-y-1 my-2">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span style={{ color: "var(--warning)" }}>★ {rating.toFixed(1)}</span>
          {distanceKm !== undefined && (
            <span style={{ color: "var(--text-3)" }}>{distanceKm} km</span>
          )}
        </div>
        <p className="text-[16px] font-syne" style={{ color: "var(--text-1)" }}>
          {formatPrice(startingPrice)}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          (onAction || onSelect)?.();
        }}
        className="w-full min-h-[40px] rounded-[12px] text-[12px] font-extrabold text-white active:scale-[0.97]"
        style={{ background: isSelected ? "var(--brand-pressed)" : "var(--brand)" }}
      >
        {actionLabel}
      </button>
    </div>
  );
}
