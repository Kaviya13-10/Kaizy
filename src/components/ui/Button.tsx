"use client";

import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
}

export default function Button({
  variant = "primary",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  children,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  const variantClasses: Record<ButtonVariant, string> = {
    primary: "min-h-[56px] rounded-[14px] px-5 py-3 text-[14px] font-extrabold text-white text-center leading-snug",
    secondary: "min-h-[48px] rounded-[14px] px-4 py-2.5 text-[14px] font-bold border text-center leading-snug",
    ghost: "min-h-[44px] rounded-[12px] px-3.5 py-2 text-[13px] font-bold bg-transparent text-center leading-snug",
    success: "min-h-[56px] rounded-[14px] px-5 py-3 text-[14px] font-extrabold text-white text-center leading-snug",
    danger: "min-h-[56px] rounded-[14px] px-5 py-3 text-[14px] font-extrabold text-white text-center leading-snug",
    icon: "w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-[12px] p-0 flex items-center justify-center border",
  };

  const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
      background: "var(--brand)",
      boxShadow: "var(--shadow-brand)",
    },
    secondary: {
      background: "var(--bg-2)",
      color: "var(--text-1)",
      borderColor: "var(--border-2)",
    },
    ghost: {
      color: "var(--text-2)",
    },
    success: {
      background: "var(--success)",
      boxShadow: "0 8px 24px -4px rgba(0,208,132,0.30)",
    },
    danger: {
      background: "var(--danger)",
      boxShadow: "0 8px 24px -4px rgba(255,51,51,0.30)",
    },
    icon: {
      background: "var(--bg-2)",
      color: "var(--text-1)",
      borderColor: "var(--border-1)",
    },
  };

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 transition-transform duration-[80ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] select-none active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none ${
        fullWidth ? "w-full" : ""
      } ${variantClasses[variant]} ${className}`}
      style={{ ...variantStyles[variant], ...style }}
      {...rest}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2 animate-pulse">
          <span>•••</span>
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
