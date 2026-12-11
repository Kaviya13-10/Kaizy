"use client";

import React, { useState } from "react";
import VoiceMicButton from "./VoiceMicButton";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  onVoiceResult?: (transcript: string) => void;
  voiceLang?: string;
}

export default function Input({
  label,
  error,
  helperText,
  leftElement,
  rightElement,
  onVoiceResult,
  voiceLang = "en-IN",
  disabled,
  value,
  className = "",
  style,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const isFilled = Boolean(value !== undefined && String(value).length > 0);

  const borderColor = error
    ? "var(--danger)"
    : focused
    ? "var(--brand)"
    : isFilled
    ? "var(--border-2)"
    : "var(--border-1)";

  return (
    <div className={`w-full space-y-1.5 ${disabled ? "opacity-35 pointer-events-none" : ""}`}>
      {label && (
        <label className="block text-[12px] font-bold" style={{ color: "var(--text-2)" }}>
          {label}
        </label>
      )}
      <div
        className="w-full min-h-[48px] rounded-[14px] px-3.5 flex items-center gap-2.5 transition-all"
        style={{
          background: "var(--bg-input)",
          border: `${focused || error ? 2 : 1.5}px solid ${borderColor}`,
          ...style,
        }}
      >
        {leftElement && <div className="shrink-0">{leftElement}</div>}
        <input
          disabled={disabled}
          value={value}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`flex-1 min-w-0 bg-transparent text-[14px] font-medium outline-none placeholder:text-[var(--text-3)] ${className}`}
          style={{ color: "var(--text-1)" }}
          {...rest}
        />
        {onVoiceResult && <VoiceMicButton onTranscript={onVoiceResult} lang={voiceLang} />}
        {rightElement && <div className="shrink-0">{rightElement}</div>}
      </div>
      {error ? (
        <p className="text-[12px] font-semibold flex items-center gap-1" style={{ color: "var(--danger)" }}>
          <span>✕</span>
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-[12px]" style={{ color: "var(--text-3)" }}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
