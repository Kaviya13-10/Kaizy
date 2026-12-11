"use client";

import React from "react";

export type SheetSnap = "peek" | "half" | "full";

export interface BottomSheetProps {
  snap?: SheetSnap;
  onSnapChange?: (next: SheetSnap) => void;
  children: React.ReactNode;
  className?: string;
}

const snapHeight: Record<SheetSnap, string> = {
  peek: "28vh",
  half: "52vh",
  full: "88vh",
};

export default function BottomSheet({
  snap = "peek",
  onSnapChange,
  children,
  className = "",
}: BottomSheetProps) {
  const cycleSnap = () => {
    if (!onSnapChange) return;
    const order: SheetSnap[] = ["peek", "half", "full"];
    const next = order[(order.indexOf(snap) + 1) % order.length];
    onSnapChange(next);
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 rounded-t-[28px] transition-[height,transform] duration-[350ms] ease-[cubic-bezier(0,0,0.2,1)] flex flex-col mx-auto max-w-[480px] ${className}`}
      style={{
        height: snapHeight[snap],
        background: "var(--bg-1)",
        borderTop: "1px solid var(--border-1)",
        boxShadow: "var(--shadow-float)",
      }}
    >
      <button
        type="button"
        onClick={cycleSnap}
        aria-label="Toggle bottom sheet height"
        className="w-full py-3 flex items-center justify-center shrink-0"
      >
        <span
          className="block rounded-full"
          style={{
            width: 32,
            height: 4,
            background: "var(--border-2)",
          }}
        />
      </button>
      <div className="flex-1 overflow-y-auto px-4 pb-6">{children}</div>
    </div>
  );
}
