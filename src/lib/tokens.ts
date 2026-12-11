// ============================================================
// KAIZY DESIGN TOKENS — Single Source of Truth (G-01)
// Rule:
//   Success green (#00D084) = money / accepted / online only
//   Red (#FF3333)           = SOS / error / decline only
//   Orange (#FF6B00)        = primary action only
//   Gold (#FFB800)          = star ratings / pending only
// ============================================================

export const TOKENS = {
  brand: {
    default: "#FF6B00",
    pressed: "#CC5200",
    tint: "rgba(255, 107, 0, 0.08)",
  },
  semantic: {
    success: "#00D084", // payments, accepted, online
    danger: "#FF3333",  // emergency, errors, decline
    warning: "#FFB800", // ratings, pending
    info: "#3B7DFF",    // user location pin
  },
  dark: {
    bg0: "#080808",
    bg1: "#111111",
    bg2: "#1A1A1C",
    bg3: "#222226",
    text1: "#FFFFFF",
    text2: "#A1A1AA",
    text3: "#52525B",
  },
  light: {
    bg0: "#F5F5F7",
    bg1: "#FFFFFF",
    bg2: "#FFFFFF", // + shadow
    bg3: "#F0F0F2",
    text1: "#09090B",
    text2: "#3F3F46",
    text3: "#71717A",
  },
} as const;

export const CSS_VARS = {
  brand: "var(--brand)",
  brandPressed: "var(--brand-pressed)",
  brandTint: "var(--brand-tint)",
  success: "var(--success)",
  danger: "var(--danger)",
  warning: "var(--warning)",
  info: "var(--info)",
  bg0: "var(--bg-0)",
  bg1: "var(--bg-1)",
  bg2: "var(--bg-2)",
  bg3: "var(--bg-3)",
  text1: "var(--text-1)",
  text2: "var(--text-2)",
  text3: "var(--text-3)",
} as const;

export const TYPOGRAPHY = {
  fonts: {
    display: "var(--font-syne), 'Syne', system-ui, sans-serif", // Syne 800: prices, ETA, KaazyScore, hero numbers only
    sans: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", // 800/700/600/400: all UI text
    mono: "var(--font-jetbrains), 'JetBrains Mono', monospace", // booking IDs, transaction IDs only
  },
  scale: [56, 40, 28, 20, 16, 14, 12, 10] as const,
  minSizePx: 10,
  minWeight: 400,
  overflowHeadroom: 0.35, // +35% width headroom for Tamil/Hindi strings
} as const;

export const LAYOUT = {
  screenPaddingPx: 16,
  spacingScale: [4, 8, 12, 16, 20, 24, 32, 40, 48] as const,
  tapTargets: {
    minPx: 44,
    preferredPx: 48,
    ctaPx: 56, // Accept / Pay / SOS
  },
  minAdjacentGapPx: 8,
  bottomNavClearancePx: 100,
} as const;

export const MOTION = {
  screenForwardMs: 280,
  screenBackMs: 240,
  sheetMs: 350,
  decelerateCurve: "cubic-bezier(0.0, 0.0, 0.2, 1)",
  buttonPressMs: 80,
  buttonPressScale: 0.97,
  togglePillMs: 200,
  springCurve: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  jobAcceptedFlashMs: 200,
  jobAlertVibratePattern: [500, 200, 500] as const,
  maxFeedbackMs: 500,
} as const;

export default TOKENS;
