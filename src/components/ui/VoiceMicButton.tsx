"use client";

import React, { useState } from "react";
import { Mic, MicOff } from "lucide-react";

export interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  lang?: string;
  label?: string;
}

export default function VoiceMicButton({
  onTranscript,
  lang = "en-IN",
  label = "Voice input",
}: VoiceMicButtonProps) {
  const [listening, setListening] = useState(false);

  const startListening = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRec as any)();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListening(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript;
        if (transcript) onTranscript(transcript);
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={startListening}
      aria-label={label}
      title={label}
      className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-transform duration-[80ms] active:scale-[0.97]"
      style={{
        background: listening ? "var(--danger-tint)" : "var(--brand-tint)",
        color: listening ? "var(--danger)" : "var(--brand)",
      }}
    >
      {listening ? <MicOff size={20} strokeWidth={2} aria-hidden="true" /> : <Mic size={20} strokeWidth={2} aria-hidden="true" />}
    </button>
  );
}
