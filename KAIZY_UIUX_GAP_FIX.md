# KAIZY — UI/UX GAP FIX PROMPTS
## For Stitch (design) → handoff to Antigravity (build)
## Companion to KAIZY_COMPLETE_GAP_FIX.md (functional fixes)

---

> **TO STITCH:**
> The built product does not match the approved design.
> Screens exist as shells, states are missing, and flows feel
> inconsistent between Hirer and Worker sides.
> Your job: produce a corrected, complete design set that closes every
> gap below, in dark and light themes, at 390px width.
> Reference patterns: Rapido (dispatch + captain home), Uber (map-first
> tracking), Swiggy (bottom sheets + chips), Blinkit (urgency),
> Zomato (profile trust), PhonePe (payment success).
>
> Two booking modes drive the whole product:
> SOS = system dispatches, no browsing.
> Later = browse workers, see prices, check availability, schedule.

---

# PART 1 — GLOBAL FIXES (apply to every screen)

## G-01 — Tokens (single source of truth)
```
Export these as design tokens. No hard-coded colors in any screen.

Brand:        #FF6B00  (pressed #CC5200, tint rgba(255,107,0,0.08))
Success:      #00D084  (payments, accepted, online)
SOS/Danger:   #FF3333  (emergency, errors, decline)
Warning:      #FFB800  (ratings, pending)
Info:         #3B7DFF  (user location pin)

Dark:  bg-0 #080808 | bg-1 #111111 | bg-2 #1A1A1C | bg-3 #222226
Light: bg-0 #F5F5F7 | bg-1 #FFFFFF | bg-2 #FFFFFF+shadow | bg-3 #F0F0F2
Text dark:  #FFFFFF / #A1A1AA / #52525B
Text light: #09090B / #3F3F46 / #71717A

Rule: Success green = money/accepted only. Red = SOS/error only.
Orange = primary action only. Gold = star ratings only.
```

## G-02 — Typography
```
Syne 800:            prices, ETA, KaazyScore, hero numbers only
Plus Jakarta Sans:   all UI text (800/700/600/400)
JetBrains Mono:      booking IDs, transaction IDs only

Scale: 56 / 40 / 28 / 20 / 16 / 14 / 12 / 10
Minimum text size: 10px. Minimum weight: 400.
Tamil and Hindi strings run ~25-35% longer than English:
design every label with 35% overflow headroom; no fixed-width labels.
```

## G-03 — Layout, touch targets, safe areas
```
Screen padding 16px. Spacing scale 4/8/12/16/20/24/32/40/48.
Tap targets: 44px minimum, 48px preferred, 56px for Accept / Pay / SOS.
Min 8px between adjacent tappable elements.
Respect status bar and gesture-bar safe areas on every screen.
Content above bottom nav needs 100px bottom padding.
```

## G-04 — Navigation consistency
```
Bottom nav: 4 tabs, fixed order — Home | SOS | My Jobs | Profile.
SOS label is always red, never gray.
Nav visible on: Home, My Jobs, Earnings, Profile, Notifications.
Nav hidden on: onboarding, login, searching, tracking, chat, payment,
job alert, active job.
Every screen reachable by Android back button; define parent per screen.
```

## G-05 — Components (all states, both themes)
```
Primary button 56px / radius 14 / brand fill / glow shadow.
States: default, pressed (scale .97), loading, disabled (opacity .35).
Secondary, Ghost, Success, Danger, Icon (44px) button variants.
Inputs: default, focused (2px brand), filled, error, disabled.
Worker card: horizontal (168w) and full-width (88h) variants;
states default / selected / best-match.
Chips: category, filter, status, verification badge.
Bottom sheet: peek / half / full; handle 32x4; radius 28 top.
Toasts: success / error / info; 3s auto-dismiss.
Skeleton variant for EVERY data component (see G-06).
```

## G-06 — Loading, empty, error (currently missing everywhere)
```
Loading: skeleton shimmer matching the exact content shape.
No spinners except payment processing.
Design skeletons for: worker card, worker list row, profile, earnings,
booking row, chat, notification row.

Empty states (illustration + one line + one action):
no workers online, no bookings, no notifications, no reviews yet,
no portfolio photos, no messages.

Error states (what happened + what to do + one button):
no internet, GPS failed, payment failed, worker cancelled, OTP wrong/
expired/blocked, slot unavailable, UPI not found, session expired,
generic. Always state when no money was charged.
```

## G-07 — Motion spec
```
Screen forward 280ms / back 240ms / sheet 350ms (decelerate curve).
Button press scale .97 (80ms spring).
Toggle pill 200ms spring + haptic click.
Payment success: green radial expand + checkmark draw.
Job accepted: 200ms full-screen green flash.
Job alert: slide up, vibrate pattern 500-200-500, custom sound.
No looping decorative animation. Nothing over 500ms for feedback.
```

## G-08 — Iconography
```
Replace emoji used as UI chrome with one consistent icon set
(24px outline default, filled when active).
Emoji allowed ONLY for trade identity (⚡🔧🚗❄️🪚🎨⚒️🔒) and status flavor.
Every icon button has an accessibility label.
```

## G-09 — Accessibility
```
Contrast: 4.5:1 body text, 3:1 large text and UI components.
Test every screen at 120% system font scale with no truncation of
price, ETA, or action labels.
Never rely on color alone: success = green + check, error = red + cross.
Low-literacy support: icon + text on every button; emoji-first category
selection; voice input on search and description fields.
```

## G-10 — Theme rules
```
Dark is default; Light and System also supported.
Maps stay in dark style in both themes.
Worker job-alert takeover is always dark.
Cross-fade theme switch 300ms, no flash.
Deliver every screen in both themes.
```

---

# PART 2 — SCREEN-BY-SCREEN FIX LIST

Format: **Gap** (what is wrong now) → **Fix** (what to design).

## Auth & Onboarding

### S-01 Splash
Gap: no defined hold time or transition; white flash on load.
Fix: #080808 background from first frame; icon spring-in, wordmark,
tagline; 1.5s then Language Select.

### S-02 Language Select
Gap: language list static; Tamil not prioritized.
Fix: 2x4 grid, Tamil first, each cell shows native script + English name;
selected = 2px brand border; persists and re-renders the app immediately.

### S-03 User Type (Worker / Hirer)
Gap: role is ambiguous and drives the role-flash bug.
Fix: two large cards (160px), clear copy, single selection required
before Continue. Selection is final for the session and sets routing.

### S-04 Phone + OTP
Gap: no real OTP states.
Fix: phone entry with +91 prefix and live validation; WhatsApp label;
6-box OTP (52x60), auto-advance, auto-submit, resend countdown,
and designed states: wrong (shake + red), expired, blocked, rate-limited,
success (green flash).

### S-05 Hirer Onboarding (3 screens)
Gap: hirer lands on home with no profile or saved address.
Fix: (1) name + optional photo, (2) location with live map pin and
landmark field, (3) ready screen with live count of online workers and
three real worker previews. Progress dots on all three.

### S-06 Worker Onboarding (6 screens)
Gap: no pricing setup, no working camera flows, no domain questions.
Fix:
1. Selfie — circular viewfinder, 3 liveness prompts (look, blink, smile),
   success badge, manual-upload fallback.
2. Trade — 2x4 icon grid; selecting a trade expands domain-specific
   sub-skill chips (e.g. Mechanic: bike puncture, car puncture, battery
   jump, engine stall, towing, brake issue).
3. Pricing — one row per selected sub-skill: name, min/max inputs,
   grey "Market ₹x–₹y" reference, inline range validation (±30%),
   charge-type selector (per job / per hour / both). Pre-filled with
   market averages.
4. ID verification — document type chips, camera frame with 3:2 guide,
   auto-capture + manual capture, front/back review, rejection reasons
   in plain language, skip option with consequence text.
5. Area and availability — map with draggable pin, radius slider with live
   circle, day chips, time pickers, night-job toggle with earning note.
6. UPI — live format validation, verify state, success badge, optional
   bank section, completion summary card ("KaazyPassport ready").

## Hirer Side

### S-07 Hirer Home
Gap: map is simulated; worker data is hardcoded; no empty state.
Fix: full-bleed dark map; top gradient with location, bell, white search
pill with voice mic; floating SOS (56px, pulse); category chips with live
counts; bottom sheet with peek (cards) and full (list, sort chips);
skeleton and empty states.

### S-08 SOS Screen
Gap: "Find Help Now" leads nowhere; no location confirmation.
Fix: dark-red-tinted screen; GPS row with change option; 2x3 problem grid
with live ETA per problem; 64px "Find Help Now" disabled until location +
problem chosen; manual-landmark fallback when GPS fails.

### S-09 Searching / Dispatch
Gap: no waiting state.
Fix: pulsing rings on map, worker dots popping in as notified, fixed
bottom sheet with dot progress, 45s countdown, cycling status text,
low-emphasis Cancel; "expanding search area" intermediate state;
no-workers end state with notify-me.

### S-10 Worker Matched
Gap: no confirmation moment.
Fix: green flash, route drawn, "Worker found" chip, worker row with
verification + rating, ETA/distance/estimate stats, escrow strip,
visit-charge pay button, free-cancel note, 4-stage progress bar.

### S-11 Later Booking: Browse
Gap: does not exist.
Fix: availability filter chips (Now / Today / Tomorrow / This week),
sort row, full-width worker cards showing starting price per service,
availability text, View Profile and Book actions, paginated list.

### S-12 Worker Public Profile
Gap: not viewable before booking; no per-problem pricing.
Fix: hero image, overlapping avatar, verification badges (only real ones),
4-stat strip, live availability line, pricing table per service plus visit
charge and quote note, portfolio grid with lightbox, rating breakdown,
tag counts, review cards, sticky bar: "from ₹x" + Book for Later + Book Now.

### S-13 Later Booking: Details, Slot, Confirm
Gap: no scheduling UI.
Fix: problem chips filtered to the worker's skills, description, up to 4
photos, voice note; quick time chips; 7-day date scroll with busy markers;
slot grid (available / taken / unavailable); summary card with deposit,
cancellation policy; confirmed screen with Add to Calendar.

### S-14 Payment + Success
Gap: no breakdown, no trust cues.
Fix: compact worker summary, itemized breakdown with info tooltips,
4-step escrow explainer, UPI app row, pay button; PhonePe-style success
animation with receipt card and escrow status.

### S-15 Live Tracking
Gap: no real tracking layout.
Fix: 65% map with direction-aware worker pin, route line, auto-fit
bounds; status chip; fixed 35% sheet with ETA, 4-stage progress, worker
row, Call / Chat / Cancel; status toasts.

### S-16 Quote Approval (hirer)
Gap: missing entirely.
Fix: non-dismissible overlay: diagnosis text, before photos, itemized
labour/parts/fee/total-more-to-pay, Approve & Pay (success) and Decline
(ghost danger).

### S-17 Job Complete + Review
Gap: no completion confirmation or review UI.
Fix: before/after side-by-side, Confirm & Release / Raise Issue;
review screen with 5-star spring fill, tag sets that switch by rating,
text field, voice-review recorder, submit.

### S-18 My Jobs (Hirer)
Gap: shares the notifications screen.
Fix: tabs Active / Upcoming / History; status cards with progress,
countdown chips, awaiting-confirmation amber state, Reschedule / Cancel,
Book Again, Rate prompt.

## Worker Side

### S-19 Worker Home
Gap: earnings hardcoded; toggle inert.
Fix: online card with toggle (green/gray states), earnings card with
today/week/month switch, KaazyScore card, nearby jobs feed, offline
and no-jobs states.

### S-20 Job Alert Takeover
Gap: alert is a list row, not an interrupt.
Fix: full-screen, dark always; trade-colored header with countdown that
turns amber under 15s and red under 5s; map preview; large earnings
figure; distance / duration / guaranteed visit pay; hirer trust row;
Accept (larger, green) vs Decline (smaller, ghost); area only, no full
address.

### S-21 Active Job (6 states)
Gap: no state-based UI.
Fix: one screen with state header color: accepted → en route → arrived
(diagnosis + quote builder with 2-photo requirement, parts rows, live
total and net-to-worker) → quote sent (waiting) → working (timer, add
parts, mark complete with after-photos) → completed (awaiting
confirmation, auto-release note).

### S-22 Payment Received
Fix: coin animation, large amount, UPI destination, breakdown with
platform contribution, View Earnings / Next Job.

### S-23 My Jobs and Earnings (Worker)
Fix: tabs Active / Upcoming / History / Earnings; confirm-by deadline
chip for scheduled jobs; address reveal rule shown ("full address 1 hour
before"); earnings bar chart with period toggle and transaction rows.

### S-24 KaazyPassport
Fix: hero with avatar and badges, 3-stat row, score card with loan
eligibility, skills chips, reviews, Share Card.

## Shared

### S-25 Notifications
Gap: static rows, dead buttons.
Fix: eight designed types (job alert with live countdown, booking
confirmed, en route, arrived, quote received, payment received, review
request, system); Today / Yesterday / Earlier groups; unread vs read
styling; filter tabs; empty state.

### S-26 Chat
Fix: bubble styles for both roles, quick-reply chips above keyboard
(role-specific), image and location messages, read receipts, skeleton.

### S-27 KonnectBot
Fix: language chips, WhatsApp-style bubbles, typing indicator, role-based
quick replies that trigger real actions, inline mini-cards for workers
and booking status.

### S-28 Settings
Fix: grouped sections (Account, Appearance, Notifications, Payment,
Worker-only: Pricing + Availability, Privacy, Support, Legal); theme
3-way selector; language chips; always-on payment notification label;
two-step delete-account.

---

# PART 3 — DESIGN QA (must pass before handoff)

```
□ Every screen exists in dark and light
□ Every data component has loading, empty, and error variants
□ Tamil strings tested for overflow on all buttons and chips
□ 120% font scale tested on 10 key screens
□ Contrast checked on brand orange over both backgrounds
□ All tap targets ≥ 44px
□ Hirer and Worker flows reviewed side by side for consistency
□ SOS flow takes ≤ 5 taps from home to dispatch
□ Later flow takes ≤ 6 steps from home to confirmed booking
□ Price visible before any payment ask
□ Escrow explanation on every payment screen
□ Prototypes linked: Hirer SOS, Hirer Later, Worker accept-to-paid,
  Onboarding (both roles)
```

## Deliverables
```
□ Figma file: components, tokens, all screens, both themes, 390px
□ Component states sheet
□ Motion spec (duration, easing, delay)
□ Mapbox dark style JSON
□ Illustration set (empty + error states)
□ App icon 1024x1024 + Play Store feature graphic 1024x500
□ Developer handoff: spacing in dp, z-order per screen,
  responsive notes for 5" and 6.5" displays
```
