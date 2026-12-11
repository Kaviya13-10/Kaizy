"use client";

import React from "react";

export type ChipVariant = "category" | "filter" | "status" | "verification";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChipVariant;
  active?: boolean;
  tone?: "brand" | "success" | "danger" | "warning" | "info";
}

export default function Chip({
  variant = "filter",
  active = false,
  tone = "brand",
  className = "",
  children,
  style,
  ...rest
}: ChipProps) {
  const toneVar: Record<string, { fg: string; bg: string }> = {
    brand: { fg: "var(--brand)", bg: "var(--brand-tint)" },
    success: { fg: "var(--success)", bg: "var(--success-tint)" },
    danger: { fg: "var(--danger)", bg: "var(--danger-tint)" },
    warning: { fg: "var(--warning)", bg: "var(--warning-tint)" },
    info: { fg: "var(--info)", bg: "var(--info-tint)" },
  };

  const t = toneVar[tone] || toneVar.brand;

  const chipStyle: React.CSSProperties =
    variant === "status" || variant === "verification"
      ? {
          background: t.bg,
          color: t.fg,
          border: `1px solid ${t.fg}33`,
        }
      : active
      ? {
          background: "var(--brand)",
          color: "#FFFFFF",
          border: "1px solid var(--brand)",
        }
      : {
          background: "var(--bg-2)",
          color: "var(--text-2)",
          border: "1px solid var(--border-1)",
        };

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full text-[12px] font-bold transition-all active:scale-95 whitespace-nowrap ${className}`}
      style={{ ...chipStyle, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}
