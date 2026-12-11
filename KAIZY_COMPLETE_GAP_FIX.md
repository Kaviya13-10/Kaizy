# KAIZY — COMPLETE GAP FIX MASTER PROMPTS
## Every Bug · Every Missing Feature · Every Broken Flow
## Give each prompt to Antigravity in numbered order
## Do not skip. Each builds on the previous.

---

> **How to use this document:**
> Each prompt is a standalone instruction.
> Paste directly into Antigravity (Claude Opus 4.5).
> Complete each fully before moving to the next.
> After each prompt: test on a real phone before continuing.
> Estimated total: 20 working days for one senior engineer.

---

# ════════════════════════════════════════════════
# BLOCK A — CRITICAL BUGS (Fix First. Nothing Works Until These Are Done.)
# ════════════════════════════════════════════════

## PROMPT A-01 — ROLE FLASH BUG + BLANK SCREEN FLASH

```
You are fixing two critical visual bugs in the Kaizy Next.js 14 app
that make it look unfinished to every first-time user.

BUG 1 — ROLE FLASH:
When a logged-in worker opens the app, it briefly renders the
hirer dashboard before switching to the worker dashboard.
This causes a visible flash that destroys first impression trust.

ROOT CAUSE:
The app renders a default component (hirer view) before the async
Supabase user role query returns. React renders the wrong component
for ~300ms then re-renders with the correct one.

FIX REQUIRED:
1. In middleware.ts: read the JWT from the kaizy_token cookie
   synchronously (not async) and inject x-user-type into request
   headers BEFORE any page component renders.
   
2. Create a single loading component (LoadingShell) that renders
   immediately while role is being confirmed:
   - Background: #080808
   - 3 shimmer bars (full width, 60px each, 16px gap)
   - Bottom nav shimmer (full width, 72px)
   - No content. No logo. Just the skeleton.
   
3. Routing logic:
   /hirer/* routes → redirect to /worker if x-user-type = worker
   /worker/* routes → redirect to /hirer if x-user-type = hirer
   / root → redirect to /hirer or /worker based on role
   /login → skip if already authenticated (redirect to role home)
   
4. Store role in cookie (httpOnly=false so middleware can read it
   synchronously): kaizy_role = "worker" | "hirer"
   Set this cookie at the same time as kaizy_token on OTP verify.

5. Acceptance test:
   Login as worker → worker home renders on FIRST paint (no flash)
   Login as hirer → hirer home renders on FIRST paint (no flash)
   Run 20 times consecutively. Zero flashes = pass.

BUG 2 — BLANK WHITE FLASH BETWEEN SCREENS:
Every screen transition shows a white flash for ~100ms before
the dark background renders.

FIX:
In _app.tsx or layout.tsx, set:
  html { background-color: #080808; }
  body { background-color: #080808; }
In next.config.js: 
  Add Content-Security-Policy header
In every page component: set background explicitly as first CSS rule
Never rely on default browser white background.

DELIVERABLE:
- Zero role flash on 20 consecutive login attempts
- Zero white flash on 10 consecutive screen transitions
- Evidence: screen recording showing both fixes
```

---

## PROMPT A-02 — NAVIGATION STACK BUGS

```
You are fixing all navigation and routing bugs in Kaizy.
The current app has broken back navigation, wrong redirects,
and screens that lose state when navigated away from.

FIX EACH OF THESE:

BUG 1 — Android back button crashes or goes wrong screen:
In the root layout, add:
  useEffect(() => {
    const handleBackPress = () => {
      const path = window.location.pathname
      // Define parent routes for each screen
      const parentMap: Record<string, string> = {
        '/hirer/booking/searching': '/hirer',
        '/hirer/booking/matched': '/hirer',
        '/hirer/booking/payment': '/hirer',
        '/hirer/tracking': '/hirer',
        '/hirer/chat': '/hirer/my-jobs',
        '/worker/active-job': '/worker',
        '/onboarding/worker/trade': '/onboarding/worker/selfie',
        '/onboarding/worker/pricing': '/onboarding/worker/trade',
      }
      const parent = parentMap[path]
      if (parent) { router.push(parent); return true }
      return false
    }
    // Android back button: window.history.state
    window.addEventListener('popstate', handleBackPress)
    return () => window.removeEventListener('popstate', handleBackPress)
  }, [])

BUG 2 — Bottom nav disappears on some screens:
Create a layout wrapper that conditionally shows bottom nav.
Show nav on: /hirer, /hirer/my-jobs, /hirer/profile, 
             /worker, /worker/my-jobs, /worker/earnings, /worker/profile
Hide nav on: /hirer/tracking, /hirer/chat, /hirer/booking/*,
             /worker/active-job, /worker/chat, /onboarding/*, /login/*

BUG 3 — Booking flow loses state on back navigation:
Use URL params or sessionStorage to persist:
  selected trade, selected problem type, location, worker selection
So going back to step 2 of booking still shows step 1 selections.

BUG 4 — Prices showing as "₹0" or "₹NaN":
Add a formatPrice utility:
  export const formatPrice = (amount: number | null | undefined): string => {
    if (!amount || isNaN(amount)) return '—'
    return `₹${Math.round(amount).toLocaleString('en-IN')}`
  }
Replace every raw price display in the app with formatPrice().

BUG 5 — Worker profile photos not loading (shows broken image):
Wrap every <img> or <Image> for user photos with:
  const [imgSrc, setImgSrc] = useState(profilePhoto || null)
  const initials = name?.charAt(0)?.toUpperCase() || '?'
  
  If imgSrc fails: render colored circle with initials instead
  Color: deterministic from name (hash name → pick from 8 trade colors)

DELIVERABLE:
- All 5 bugs fixed and verified
- No console errors on navigation
- Back button works correctly on 5 tested screens
```

---

## PROMPT A-03 — LOADING STATES (Replace All Spinners)

```
You are replacing every loading spinner in Kaizy with skeleton screens.
Spinners make apps feel slow. Skeletons make apps feel fast.
Reference: Rapido, Swiggy, Blinkit all use skeletons exclusively.

RULE: Zero spinners anywhere in the app except the payment
processing screen (where a spinner signals active processing).

CREATE THESE SKELETON COMPONENTS:

1. WorkerCardSkeleton (matches worker card exactly):
   - 168px wide × 200px tall
   - Gray shimmer rectangle for avatar area (44px circle shape)
   - 3 shimmer bars for text (varying widths: 80%, 60%, 70%)
   - Shimmer rectangle for price (40px × 16px)
   - Shimmer rectangle for button (100% × 36px)

2. WorkerListSkeleton (for full-width worker cards in search):
   - Full width × 88px
   - Left: 52px circle shimmer
   - Right: 3 shimmer bars

3. ProfileSkeleton:
   - Top: 200px shimmer (hero area)
   - Below: 3 rows of shimmer bars
   - Stats row: 3 equal shimmer rectangles

4. EarningsSkeleton:
   - 120px tall card shimmer (earnings card)
   - 80px bar chart shimmer
   - 4 transaction row shimmers (64px each)

5. JobAlertSkeleton:
   - Used while job alert data loads before full-screen takeover
   - Full width, 160px height

6. ChatSkeleton:
   - Alternating left/right message bubble shimmers
   - 5 bubbles, varying widths

SHIMMER ANIMATION (copy this exactly):
.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.03) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.03) 75%
  );
  background-size: 200% 100%;
  animation: kaizy-shimmer 1.4s ease-in-out infinite;
}
@keyframes kaizy-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

WHERE TO USE EACH:
- Home screen worker strip: WorkerCardSkeleton (show 3 while loading)
- Search/browse results: WorkerListSkeleton (show 5 while loading)
- Worker profile page: ProfileSkeleton
- Earnings screen: EarningsSkeleton
- My Jobs screen: JobAlertSkeleton (while bookings load)
- Chat screen: ChatSkeleton

DELIVERABLE:
- All 6 skeleton components built
- All spinners replaced (except payment screen)
- Every skeleton matches the actual content shape exactly
```

---

# ════════════════════════════════════════════════
# BLOCK B — AUTHENTICATION (Real OTP, Not Fake)
# ════════════════════════════════════════════════

## PROMPT B-01 — COMPLETE OTP AUTH SYSTEM

```
You are replacing the fake/broken login in Kaizy with a real
WhatsApp OTP authentication system using AiSensy.

CURRENT STATE: Login screen exists but does nothing real.
REQUIRED STATE: Full phone OTP via WhatsApp, JWT sessions,
  role-based routing, no flash bugs.

BUILD IN THIS ORDER:

STEP 1 — Database:
CREATE TABLE otp_codes (
  phone       VARCHAR(15) PRIMARY KEY,
  otp         VARCHAR(6) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  attempts    INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

STEP 2 — lib/otp.ts:

export async function sendOTP(phone: string): Promise<{
  success: boolean; error?: string
}> {
  // Rate limit: max 3 per hour
  const { count } = await supabase
    .from('otp_codes')
    .select('*', { count: 'exact', head: true })
    .eq('phone', phone)
    .gte('created_at', new Date(Date.now() - 3600000).toISOString())
  
  if ((count || 0) >= 3) {
    return { success: false, error: 'rate_limited' }
  }
  
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  
  await supabase.from('otp_codes').upsert({
    phone,
    otp,
    expires_at: new Date(Date.now() + 600000).toISOString(),
    attempts: 0
  }, { onConflict: 'phone' })
  
  // Send via AiSensy WhatsApp
  const res = await fetch('https://apis.aisensy.com/partner-apis/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-AiSensy-Project-API-Pwd': process.env.AISENSY_API_KEY!
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      type: 'template',
      template: {
        name: 'kaizy_otp_login',
        language: { code: 'en' },
        components: [{
          type: 'body',
          parameters: [{ type: 'text', text: otp }]
        }]
      },
      to: phone.startsWith('91') ? phone : '91' + phone
    })
  })
  
  if (!res.ok) {
    // Fallback: SMS via Twilio if WhatsApp fails
    await sendSMSFallback(phone, otp)
  }
  
  return { success: true }
}

export async function verifyOTP(phone: string, inputOtp: string): Promise<{
  valid: boolean; reason?: string
}> {
  const { data } = await supabase
    .from('otp_codes')
    .select('*')
    .eq('phone', phone)
    .single()
  
  if (!data) return { valid: false, reason: 'not_found' }
  if (new Date(data.expires_at) < new Date()) {
    await supabase.from('otp_codes').delete().eq('phone', phone)
    return { valid: false, reason: 'expired' }
  }
  if (data.attempts >= 5) return { valid: false, reason: 'blocked' }
  if (data.otp !== inputOtp) {
    await supabase.from('otp_codes')
      .update({ attempts: data.attempts + 1 })
      .eq('phone', phone)
    return { valid: false, reason: 'wrong' }
  }
  
  await supabase.from('otp_codes').delete().eq('phone', phone)
  return { valid: true }
}

STEP 3 — API routes:

POST /api/auth/send-otp
  Validate: /^[6-9]\d{9}$/.test(phone)
  Call sendOTP
  Return: { success, expiresIn: 600 }

POST /api/auth/verify-otp
  Call verifyOTP
  If invalid: return { error: reason, attemptsLeft }
  If valid:
    Find or create user in users table
    Generate JWT (jose library, 30 day expiry)
    Set TWO cookies:
      kaizy_token: JWT (httpOnly, 30d, secure)
      kaizy_role: user.user_type (NOT httpOnly, 30d)
    Return: { isNewUser, userType, userId }

POST /api/auth/logout
  Clear both cookies
  Update users: fcm_token = NULL if provided

STEP 4 — Login UI (/login):

Screen 1 — Phone entry:
  +91 flag prefix + 10-digit input (numeric keyboard)
  WhatsApp icon + "OTP sent to WhatsApp" label
  Validate format live: show green check when 10 digits
  "Send OTP" button: disabled until valid format
  After send: auto-navigate to OTP screen

Screen 2 — OTP entry (/login/otp?phone=XXXXXXXXXX):
  6 large input boxes (52×60px each, 8px gap)
  Auto-focus first box on mount
  Auto-advance to next box on digit entry
  Auto-submit when 6th digit entered
  Countdown: "Resend in 0:28" → "Resend OTP" after 30s
  
  Error states:
    wrong: shake all boxes + red border + "Wrong OTP. X attempts left"
    expired: "OTP expired. Request a new one" + auto-clear
    blocked: "Too many attempts. Request new OTP"
  
  Success: green flash + navigate to role home

DELIVERABLE:
- Real WhatsApp OTP working on test phone
- JWT cookies set correctly
- All error states handle gracefully
- Role routing works post-login
```

---

# ════════════════════════════════════════════════
# BLOCK C — ONBOARDING (Complete Both Flows)
# ════════════════════════════════════════════════

## PROMPT C-01 — HIRER ONBOARDING (3 Screens)

```
You are building the complete hirer onboarding flow.
Currently hirers are dropped on the home screen with no profile,
no saved address, and no preferences set.

BUILD /onboarding/hirer/ with 3 screens:

SCREEN 1 — /onboarding/hirer/profile:
  Progress: dot 1 of 3 (active), 2, 3
  
  Profile photo upload:
    Circular 80px upload area, dashed #FF6B00 border
    Tap: open choice sheet "Camera" | "Gallery"
    On photo selected: show preview, allow retake
    Upload to S3 on "Continue" (don't block UI while uploading)
    If skipped: generate color avatar from name initial
  
  Name input:
    Label: "Your name"
    Placeholder: "How should workers address you?"
    Required, min 2 chars
    Accepts Tamil/Devanagari/Latin characters
  
  "Continue" button: disabled until name entered
  
  On continue:
    UPDATE users SET name, profile_photo WHERE id = userId
    Navigate to screen 2

SCREEN 2 — /onboarding/hirer/location:
  Progress: dot 2 active
  
  "Where do you usually need help?" heading
  
  Auto-detect GPS:
    On mount: request geolocation permission
    If granted: reverse geocode via Mapbox, show neighborhood name
    Show on map: 200px Mapbox map, pin at detected location
    "Drag pin to adjust" instruction
    
  If GPS denied:
    Show search input with Mapbox autocomplete
    User types address, picks from dropdown
  
  Landmark input (optional):
    "Any landmark?" placeholder: "Near blue gate, 3rd floor..."
  
  "Use this location" primary button
  
  On continue:
    INSERT into saved_locations (user_id, label='Home', address, landmark, lat, lng, is_default=true)
    Navigate to screen 3

SCREEN 3 — /onboarding/hirer/ready:
  No form inputs. Completion screen.
  
  Show: "You're all set! 🎉"
  
  Live count (real Supabase query):
    "X verified workers are online in your area right now"
    Fetch: SELECT COUNT(*) FROM worker_profiles WHERE is_online = TRUE
  
  Preview of 3 nearest workers (real data, same query as home screen)
  Small worker cards, non-interactive
  
  "Start Booking" primary button → /hirer
  
  On navigate: UPDATE users SET onboarding_complete = TRUE

DELIVERABLE:
- All 3 screens functional
- Photos upload to S3
- Location saves to saved_locations table
- "Start Booking" lands on real home screen
```

---

## PROMPT C-02 — WORKER ONBOARDING (6 Screens)

```
You are building the complete worker onboarding flow.
This is the most critical flow: it determines service quality
for every hirer who ever uses Kaizy.

BUILD /onboarding/worker/ with 6 screens:

SCREEN 1 — /onboarding/worker/selfie:
  "Your KaazyPassport starts here"
  
  LIVENESS DETECTION:
  Use: @mediapipe/face_detection (npm package)
  Or: face-api.js for browser compatibility
  
  Camera viewfinder: circular 200px diameter
  Instructions appear one at a time (2 second intervals):
    "Look straight at the camera"
    "Blink slowly"  
    "Smile"
  
  Detect each action using face detection library.
  On all 3 completed: auto-capture frame.
  
  Fallback (if library fails or camera denied):
    "Upload a clear photo of your face instead"
    File upload input: accepts image/*
  
  On photo captured/uploaded:
    Preview the photo
    "Looks good? Continue" or "Retake"
    On continue: upload to AWS S3 at selfies/{userId}.jpg
    UPDATE users SET profile_photo = s3url
  
  Name input below camera:
    "Full name (as on ID)"
    Required
  
  Experience slider:
    "Years of experience: X"
    Range: 0-35, step 1
    0 shows "Just starting out"
  
  "Continue" → screen 2

SCREEN 2 — /onboarding/worker/trade:
  "What is your main trade?"
  
  2×4 icon grid, single select:
    ⚡ Electrician | 🔧 Plumber | 🚗 Mechanic | ❄️ AC Repair
    🪚 Carpenter | 🎨 Painter | ⚒️ Mason | 🔒 Locksmith
  
  On trade select: EXPAND sub-skills below grid
  
  Sub-skills by trade (multi-select chips, all unselected by default):
  
  electrician: Fan/Light repair · MCB/Switchboard · Wiring fault ·
    Full wiring · AC electrical · Inverter/Battery · CCTV/Smart home
  
  plumber: Tap repair · Pipe leak · Drain cleaning · Toilet repair ·
    Water motor · Pipe burst (emergency)
  
  mechanic: Puncture (bike) · Puncture (car) · Puncture (truck) ·
    Battery jumpstart · Engine stall · Car towing · Brake issue
  
  ac_repair: Not cooling · Gas refill · Cleaning · Installation · PCB repair
  
  carpenter: Door/Window · Furniture repair · Lock/Hardware
  
  painter: Room painting · Wall patch · Waterproofing
  
  mason: Tile repair · Waterproofing · Concrete work
  
  locksmith: Door lock · Padlock · Digital lock
  
  Secondary trades (optional):
    "Can you also do:" multi-select of remaining trades (smaller chips)
  
  Validation: at least 1 sub-skill selected
  
  On continue:
    UPDATE worker_profiles SET trade_primary, trade_secondary, sub_skills
    Navigate to pricing screen

SCREEN 3 — /onboarding/worker/pricing:
  "Set your prices"
  "Hirers see these before booking you"
  
  DYNAMIC TABLE — generated from selected sub-skills:
  
  Fetch market_pricing for each selected sub_skill.
  For each row show:
    Left: display_name (in worker's selected language)
    Center: ₹[min input] — ₹[max input]
    Below: "Market: ₹{mp.price_min}–₹{mp.price_max}" in gray
  
  Input validation:
    Min must be >= market_pricing.price_min * 0.70
    Max must be <= market_pricing.price_max * 1.30
    Min must be < Max
    Show inline error if violated
  
  Pre-fill all inputs with market average values
  
  Charge type (radio):
    "Per job (quoted after seeing problem)" ← default, recommended
    "Per hour (₹X/hr regardless of work)"
    "Both (I decide per job)"
  
  "Set My Prices" button → validate all rows → save
  
  On save:
    Batch INSERT into worker_pricing:
      worker_id, trade, problem_type, price_min, price_max
    for each row in the table
  
  Navigate to screen 4

SCREEN 4 — /onboarding/worker/verification:
  "Verify your identity"
  
  Show incentive:
    "Verified workers earn 3× more than unverified"
    (this is real data from market research — show it)
  
  Document type selector (horizontal chips, single select):
    Aadhaar (recommended) | Voter ID | Driving Licence | PAN Card
  
  CAMERA CAPTURE FLOW:
  
  When Aadhaar selected:
    Screen A — Front of document:
      Camera viewfinder with document guide rectangle (3:2 ratio)
      Dashed #FF6B00 border on guide rectangle
      "Place Aadhaar card within frame"
      Auto-capture when card detected + sharp + fills 80%+ of frame
      Or: "Capture" manual button always visible
      
    Screen B — Back of document:
      Same UI
      "Now flip and capture the back"
    
    Review screen:
      Show both thumbnails side by side
      "Is all text clearly readable?"
      "Retake front" / "Retake back" buttons
      "Submit for verification" → upload both to S3
  
  If camera permission denied:
    Show file upload inputs for front + back
  
  On upload:
    Store S3 URLs in a verification_requests table
    UPDATE worker_profiles SET verification_lvl = 1
    (ops team reviews async and bumps to lvl 2 when approved)
  
  Show: "✓ Documents submitted · Reviewed within 24 hours"
  "Continue" → don't wait for approval → screen 5
  
  Skip option: "Skip for now (limits job value)" → still goes to screen 5
    If skipped: verification_lvl stays at 0

SCREEN 5 — /onboarding/worker/availability:
  "Where and when do you work?"
  
  HOME LOCATION:
    Map (200px Mapbox) with GPS pin
    Auto-detect on mount
    Drag to adjust
    
  SERVICE RADIUS:
    Slider: 2km — 30km
    Map circle updates live as slider moves
    Default: 10km
    Show: "You'll see jobs within Xkm of your home"
  
  AVAILABILITY DAYS:
    7 day chips: Mon Tue Wed Thu Fri Sat Sun
    All selected by default
    Tap to deselect
    At least 1 must be selected
  
  WORKING HOURS:
    From: time picker → default 08:00
    To: time picker → default 20:00
  
  NIGHT JOBS:
    "Accept emergency night jobs (9pm–6am)?" toggle
    Default: OFF
    If ON: show "+₹50–₹100 night premium on each job"
  
  On continue:
    UPDATE worker_profiles SET latitude, longitude, 
    service_radius_km, avail_days, avail_from, avail_to, night_available
    Navigate to screen 6

SCREEN 6 — /onboarding/worker/payment:
  "Where should we send your money?"
  
  UPI ID input:
    Placeholder: "yourname@upi or number@paytm"
    Live format validation: /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/
    
  REAL-TIME UPI VERIFICATION:
    After valid format entered:
    Show: "Verifying..." spinner on the field
    API call: POST /api/verify-upi { upiId }
    In that API: send a ₹1 Razorpay transfer to the UPI
    On success: "✓ UPI verified" green badge
    On fail: "UPI ID not found. Check and try again." red text
  
  Bank account (optional, collapsible section):
    "Add bank account for large payouts"
    IFSC + Account number inputs
  
  COMPLETION SCREEN (after UPI verified + "Complete"):
    Full screen animation:
      Animated checkmark draws itself (SVG stroke animation, 600ms)
      "KaazyPassport ready! 🎉"
    
    Summary card shows:
      Avatar | Name | Trade | Skills (3 shown)
      "Starting from ₹{lowest price}" 
      "Verification pending (12–24 hrs)" amber badge
      "Service area: Xkm around {neighborhood}"
    
    "Start Earning →" button → /worker

DELIVERABLE:
- All 6 screens functional and save to correct tables
- Selfie camera + liveness check working
- ID document camera capture working
- Pricing table saves correct values per problem type
- UPI verification makes real API call
- Completion screen shows real data
```

---

# ════════════════════════════════════════════════
# BLOCK D — HOME SCREENS (No More Hardcoded Data)
# ════════════════════════════════════════════════

## PROMPT D-01 — HIRER HOME (Live Data from Supabase)

```
You are replacing every hardcoded value on the hirer home screen
with real Supabase queries and Mapbox map integration.

CURRENT STATE: 5 fake workers (Raju, Meena etc.) hardcoded in JSX.
"24 workers online" is a static string.
Map is not real (simulated with CSS).

REQUIRED STATE:

1. REAL MAPBOX MAP (full bleed, 0 margin):
   import mapboxgl from 'mapbox-gl'
   mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!
   
   Style: 'mapbox://styles/mapbox/dark-v11'
   Center: user's GPS coordinates
   Zoom: 14
   Controls: NONE (no compass, no scale, no attribution visible)
   
   Worker dots on map (for each online worker):
     32px circle, trade color background, white emoji text
     On tap: expand bottom sheet + highlight that worker's card
   
   User pin:
     Blue circle 16px with 32px pulsing ring
     rgba(59,139,255,0.3) pulsing background
   
   Map NEVER shows scrollbars or white borders.
   Map rerenders if GPS location changes significantly.

2. REAL GPS LOCATION:
   const [location, setLocation] = useState<{lat:number,lng:number}|null>(null)
   const [locationName, setLocationName] = useState('Detecting location...')
   
   useEffect(() => {
     navigator.geolocation.getCurrentPosition(
       async (pos) => {
         setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
         // Reverse geocode
         const res = await fetch(
           `https://api.mapbox.com/geocoding/v5/mapbox.places/` +
           `${pos.coords.longitude},${pos.coords.latitude}.json` +
           `?types=neighborhood,place&limit=1` +
           `&access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}`
         )
         const data = await res.json()
         setLocationName(data.features?.[0]?.text || 'Your location')
       },
       () => setLocationName('Set your location')
     )
   }, [])

3. REAL ONLINE WORKER COUNT (live, updates automatically):
   useEffect(() => {
     const fetchCount = async () => {
       const { count } = await supabase
         .from('worker_profiles')
         .select('*', { count: 'exact', head: true })
         .eq('is_online', true)
       setOnlineCount(count || 0)
     }
     
     fetchCount()
     
     const channel = supabase.channel('online-count')
       .on('postgres_changes', {
         event: '*', schema: 'public', table: 'worker_profiles'
       }, fetchCount)
       .subscribe()
     
     return () => supabase.removeChannel(channel)
   }, [])

4. REAL NEARBY WORKERS:
   Supabase RPC (create this in SQL editor):
   
   CREATE OR REPLACE FUNCTION get_nearby_workers(
     user_lat DECIMAL, user_lng DECIMAL,
     trade_filter TEXT DEFAULT NULL,
     radius_km INTEGER DEFAULT 20
   )
   RETURNS TABLE (
     id UUID, name TEXT, profile_photo TEXT,
     trade_primary TEXT, avg_rating DECIMAL,
     total_jobs INTEGER, verification_lvl INTEGER,
     is_online BOOLEAN, upi_id TEXT,
     starting_price DECIMAL, cheapest_service TEXT,
     distance_km DECIMAL, eta_minutes INTEGER
   ) AS $$
   SELECT
     wp.id, u.name, u.profile_photo,
     wp.trade_primary, wp.avg_rating,
     wp.total_jobs, wp.verification_lvl,
     wp.is_online, wp.upi_id,
     (SELECT MIN(price_min) FROM worker_pricing WHERE worker_id = wp.id
      AND (trade_filter IS NULL OR trade = trade_filter)) as starting_price,
     (SELECT mp.display_name FROM market_pricing mp
      JOIN worker_pricing wpr ON mp.problem_type = wpr.problem_type
      WHERE wpr.worker_id = wp.id
      AND (trade_filter IS NULL OR wpr.trade = trade_filter)
      ORDER BY wpr.price_min LIMIT 1) as cheapest_service,
     ROUND((6371 * acos(LEAST(1.0, cos(radians(user_lat))
       * cos(radians(wp.latitude))
       * cos(radians(wp.longitude) - radians(user_lng))
       + sin(radians(user_lat)) * sin(radians(wp.latitude))
     )))::numeric, 1) as distance_km,
     CEIL((6371 * acos(LEAST(1.0, cos(radians(user_lat))
       * cos(radians(wp.latitude))
       * cos(radians(wp.longitude) - radians(user_lng))
       + sin(radians(user_lat)) * sin(radians(wp.latitude))
     )) / 0.5) as eta_minutes
   FROM worker_profiles wp
   JOIN users u ON wp.id = u.id
   WHERE wp.is_online = TRUE
   AND wp.latitude IS NOT NULL
   HAVING distance_km <= radius_km
   ORDER BY distance_km
   LIMIT 20;
   $$ LANGUAGE SQL STABLE;
   
   Then in React:
   const { data: workers, isLoading } = useSWR(
     location ? ['workers', location.lat, location.lng, selectedTrade] : null,
     ([_, lat, lng, trade]) => supabase.rpc('get_nearby_workers', {
       user_lat: lat, user_lng: lng,
       trade_filter: trade || null, radius_km: 20
     }).then(r => r.data),
     { refreshInterval: 30000 }
   )

5. CATEGORY CHIPS WITH REAL COUNTS:
   Trade counts from same workers array:
   const counts = workers?.reduce((acc, w) => {
     acc[w.trade_primary] = (acc[w.trade_primary] || 0) + 1
     return acc
   }, {})
   
   Chip label: "⚡ Electrician · 12" (real count)
   When chip selected: filter workers array + update map dots

6. EMPTY STATE (no workers online):
   Hide worker strip. Show over map:
   "No workers online in your area right now"
   "Workers are usually online from 8am"
   "Notify me when available" button
   → saves notification preference in users table

DELIVERABLE:
- Real Mapbox map rendering
- Real GPS location shown in top bar
- Real online count updating live
- Real worker cards with real distances
- Category chips filter real workers
- Empty state when no workers online
```

---

## PROMPT D-02 — WORKER HOME (Live Earnings + Real Toggle)

```
You are making the worker home screen functional.
Currently: online toggle does nothing, earnings are fake,
job feed shows hardcoded data.

FIX ALL OF THIS:

1. ONLINE TOGGLE (captures real GPS):
   const toggleOnline = async () => {
     if (!isOnline) {
       // Must get GPS before going online
       try {
         const pos = await new Promise<GeolocationPosition>((res, rej) =>
           navigator.geolocation.getCurrentPosition(res, rej, {
             enableHighAccuracy: true, timeout: 10000
           })
         )
         
         await supabase.from('worker_profiles').update({
           is_online: true,
           latitude: pos.coords.latitude,
           longitude: pos.coords.longitude,
           last_online_at: new Date().toISOString()
         }).eq('id', currentUserId)
         
         setIsOnline(true)
         // Haptic feedback
         if ('vibrate' in navigator) navigator.vibrate(50)
         
         // Show toast: "You're online. Job alerts will appear here."
       } catch {
         // GPS denied
         showError('Enable location permission to go online')
       }
     } else {
       await supabase.from('worker_profiles')
         .update({ is_online: false })
         .eq('id', currentUserId)
       setIsOnline(false)
     }
   }
   
   Subscribe to own profile changes (in case another device goes offline):
   supabase.channel('my-profile')
     .on('postgres_changes', {
       event: 'UPDATE', table: 'worker_profiles',
       filter: `id=eq.${currentUserId}`
     }, (payload) => setIsOnline(payload.new.is_online))
     .subscribe()

2. REAL EARNINGS:
   const [period, setPeriod] = useState<'today'|'week'|'month'>('today')
   const [earnings, setEarnings] = useState(0)
   const [jobCount, setJobCount] = useState(0)
   
   const fetchEarnings = async (p: string) => {
     const startMap = {
       today: new Date().toISOString().split('T')[0] + 'T00:00:00',
       week: new Date(Date.now() - 7*86400000).toISOString(),
       month: new Date(Date.now() - 30*86400000).toISOString()
     }
     
     const { data } = await supabase
       .from('bookings')
       .select('net_to_worker')
       .eq('worker_id', currentUserId)
       .eq('status', 'confirmed')
       .gte('confirmed_at', startMap[p])
     
     const total = data?.reduce((s,b) => s + (b.net_to_worker || 0), 0) || 0
     setEarnings(total)
     setJobCount(data?.length || 0)
   }
   
   useEffect(() => { fetchEarnings(period) }, [period])

3. REAL KAAZYSCORE:
   const { data: profile } = await supabase
     .from('worker_profiles')
     .select('kaizy_score, avg_rating, total_jobs, completion_rate')
     .eq('id', currentUserId)
     .single()
   
   Display kaizy_score, avg_rating, total_jobs from real DB

4. REAL-TIME JOB ALERTS (the most important):
   useEffect(() => {
     if (!isOnline) return
     
     const channel = supabase
       .channel('job-alerts-' + currentUserId)
       .on('postgres_changes', {
         event: 'INSERT',
         schema: 'public',
         table: 'job_alerts',
         filter: `worker_id=eq.${currentUserId}`
       }, async (payload) => {
         // Only show if not expired
         if (new Date(payload.new.expires_at) > new Date()) {
           // Fetch full job details
           const { data: job } = await supabase
             .from('jobs')
             .select('*, users(name)')
             .eq('id', payload.new.job_id)
             .single()
           
           setActiveAlert({ alert: payload.new, job })
           showFullScreenAlert({ alert: payload.new, job })
           
           // Vibrate pattern
           if ('vibrate' in navigator) navigator.vibrate([500,200,200])
         }
       })
       .subscribe()
     
     return () => supabase.removeChannel(channel)
   }, [isOnline, currentUserId])

5. JOB FEED (nearby available jobs, not real-time alerts):
   Fetch from jobs table WHERE status='searching'
   and trade matches worker's trade_primary
   and distance within service_radius_km
   
   Show as card list below earnings card
   "Available Jobs Nearby [X]" heading
   Each card: trade emoji + problem + area + ₹ estimate + duration

DELIVERABLE:
- Toggle goes online/offline with real GPS
- Earnings show real data from confirmed bookings
- Period toggle (today/week/month) works
- Job alerts appear in real-time when dispatched
- KaazyScore shows real value
```

---

# ════════════════════════════════════════════════
# BLOCK E — BOOKING FLOWS (Both Modes, End to End)
# ════════════════════════════════════════════════

## PROMPT E-01 — SOS BOOKING (Instant Dispatch)

```
You are building the complete SOS booking flow.
Currently: "Find Help Now" button routes to /booking (dead end).
Required: Complete dispatch → tracking → payment flow.

SCREEN 1 — /hirer/sos:
(Current emergency screen — fix the button)

GPS Detection (on mount, no user action):
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLat(pos.coords.latitude)
      setLng(pos.coords.longitude)
      // Reverse geocode for address display
      reverseGeocode(pos.coords.longitude, pos.coords.latitude)
        .then(addr => setAddress(addr))
    },
    () => setGpsError(true)
  )

If GPS fails: show text input for landmark description
  "Describe where you are (street, landmark, area)"

Problem type grid: 2×3, using real market_pricing categories
  Show ETA from REAL nearest worker for each trade:
    "⚡ Power Failure · ~8 min" (real query)
  
  Fetch for each: SELECT MIN(distance_km) from nearby online workers
  Convert to ETA: distance / 0.5 km per minute (average speed)

"FIND HELP NOW" button:
  Active only when: GPS captured OR landmark entered AND problem selected
  
  On tap:
    Button shows spinner + "Finding help..."
    POST /api/dispatch/sos {
      lat, lng, address, problemType, hirerId
    }
    
    Response: { jobId, workersNotified, status }
    
    If status = 'no_workers':
      Show: "No workers available in your area right now"
      Options: "Notify me when available" | "Try different problem"
    
    If status = 'searching':
      Navigate to /hirer/sos/searching?jobId=XXX

SCREEN 2 — /hirer/sos/searching?jobId=:

Real-time Mapbox map:
  Full screen, user pin pulsing blue at center
  3 expanding orange rings from user pin (CSS animation)

Subscribe to job_alerts changes for this jobId:
  As alerts are created: worker dots appear on map one by one
  Each dot: scale(0) → scale(1.2) → scale(1.0) animation
  
Subscribe to jobs table for this jobId:
  When status changes to 'booked': navigate to tracking
  When status = 'no_workers': show no-workers state

Bottom sheet (fixed, cannot drag):
  "Finding workers near you..."
  Worker notification dots (5 dots, each fills as worker is notified)
  Countdown: "Workers have 0:38 to respond" (real countdown from expires_at)
  "Cancel" small text link at bottom

Auto-expand search after 45s (if no accept):
  Show: "Expanding search area..."
  POST /api/dispatch/expand { jobId }
  This queries wider radius (15km) and sends more alerts

SCREEN 3 — /hirer/tracking?bookingId=:
(Full tracking screen — built in PROMPT G-01)

BACKEND — /api/dispatch/sos:
(Full implementation in PROMPT G-02 in this document)

DELIVERABLE:
- GPS captured on SOS screen open
- Problem type shows real ETAs
- Button dispatches real job to real workers
- Searching screen shows real worker dots appearing
- Transition to tracking when worker accepts
- No-workers state handled gracefully
```

---

## PROMPT E-02 — LATER BOOKING (Browse + Schedule)

```
You are building the "Later" booking flow.
This does not exist at all currently.

Route structure:
  /hirer/browse → worker list + filters
  /hirer/browse/[workerId] → worker profile
  /hirer/book/[workerId] → booking form (problem + time)
  /hirer/book/[workerId]/confirm → payment + confirm

SCREEN 1 — /hirer/browse:

Search bar: text input with Mapbox autocomplete for location
  OR uses detected GPS

Filter bar (horizontal scroll):
  Availability chips: "Available Now" | "Today" | "Tomorrow" | "This Week"
  Default: "Available Now"

Sort row:
  "Nearest" | "Rating" | "Price" (radio-style, single select)

Worker list (full-width cards):
  Use GET /api/workers/browse?trade=X&availability=now&sortBy=distance&lat=&lng=
  
  API query logic:
    "Available Now": is_online = TRUE AND is_available = TRUE
    "Today": day of week IN avail_days AND current time within avail_from/avail_to
    "Tomorrow": next day IN avail_days
    "This Week": any day in next 7 days IN avail_days
  
  Each card shows:
    Photo + Name + Trade + Badges (✓ Aadhaar, ⭐ Top Rated)
    Rating + Jobs count + Distance + ETA
    "Starting from ₹X" (real from worker_pricing, lowest price_min for their trade)
    "Available [now/today from Xam]"
    [View Profile] ghost button | [Book Now] primary button

  Load 20 per page, "Load more" button at bottom

SCREEN 2 — /hirer/browse/[workerId]:
(Full worker profile — built in PROMPT F-01)

SCREEN 3 — /hirer/book/[workerId]:
  Worker summary card (compact, non-interactive)
  
  STEP 1 — What's the problem?:
    Trade already known from worker
    Sub-problem chips (filtered to this worker's skills)
    "Describe the problem" text input (optional)
    Photo upload: up to 4 photos "Show the problem"
    Voice note button: "Record a voice description" (60s max)
  
  STEP 2 — When do you need it?:
    Quick chips row:
      "Today ASAP" | "Today evening (5pm+)" | "Tomorrow morning" | "Pick time"
    
    If "Pick time" selected:
      Horizontal date scroll: today + next 6 days
        Each day: day name + date number + "Available"/"Busy" label
        (fetch worker's existing bookings to mark busy days)
      
      Time slot grid (2-column):
        8am | 9am | 10am | 11am | 12pm | 1pm | 2pm | 3pm | 4pm | 5pm | 6pm | 7pm
        Available: tappable white chip
        Busy: gray chip "Taken"
        Outside hours: gray chip "Unavailable"
        
        Fetch busy times: SELECT scheduled_for FROM bookings WHERE worker_id=X
          AND DATE(scheduled_for) = selected_date
          AND status NOT IN ('cancelled','refunded')
        Block ±2 hours around each existing booking
  
  STEP 3 — Confirm & Reserve:
    Summary card:
      Worker photo + name + trade
      Problem: [selected problem type]
      Date + Time: [selected slot]
      Price estimate: ₹[min]–₹[max]
      Visit charge: ₹49 (to reserve slot)
    
    Cancellation policy:
      "Free cancel until 6 hours before"
      "After that: ₹30 fee applies"
    
    "Pay ₹49 to Reserve" primary button
    → Razorpay payment
    → On success: POST /api/dispatch/later { workerId, scheduledFor, ... }
    → Navigate to: /hirer/booking/[bookingId]/confirmed

SCREEN 4 — /hirer/booking/[bookingId]/confirmed:
  "Booking Confirmed! ✓"
  
  Show:
    Worker: Name + Photo + Trade
    Date: "Tomorrow, Saturday 15 Mar · 10:00 AM"
    Booking ID: KZ-XXXX-XXXX (mono font)
  
  "Add to Calendar" button (iOS/Android calendar deep link)
  "View in My Jobs" button → /hirer/my-jobs → Upcoming tab

DELIVERABLE:
- Worker browse list with real filters
- Time slot selection respects worker availability
- ₹49 deposit payment collected
- Booking saved to database
- Worker notified via FCM + WhatsApp
```

---

# ════════════════════════════════════════════════
# BLOCK F — WORKER PROFILE (Public Viewable)
# ════════════════════════════════════════════════

## PROMPT F-01 — WORKER PROFILE PAGE

```
You are building the public worker profile page.
Hirers must be able to see this BEFORE booking.
It must show real pricing, real reviews, real availability.

Route: /hirer/worker/[workerId]

LAYOUT (single scroll page):

HERO SECTION:
  Photo: full-width 200px cover photo
    If worker has portfolio photos: use first photo
    Else: gradient using trade color (#FF6B00 for electrician etc.)
  
  Gradient overlay: bottom 100px, transparent → #080808
  Back arrow: top-left, floating, bg-overlay
  Share button: top-right, floating
  
  Below photo (on dark background):
    Avatar: 72px circle, overlaps photo/content boundary
      border: 3px solid trade-color
      Shows profile_photo or initial avatar
    
    Name: Syne 800 24px white
    Trade: "⚡ Senior Electrician · 15 yrs" PJS 400 15px --text-md
    
    Verification badges (horizontal row):
      Show only what's actually verified:
      verification_lvl >= 1: "✓ ID" green badge
      verification_lvl >= 2: "✓ Aadhaar" green badge
      cert_verified = true: "✓ ITI Cert" blue badge
      avg_rating >= 4.5 AND total_jobs >= 50: "⭐ Top Rated" gold badge

STATS ROW (4 columns, bg-2 strip):
  avg_rating ⭐ | total_jobs Jobs | completion_rate% | kaizy_score pts
  All real values from worker_profiles table

AVAILABILITY INDICATOR (real-time):
  If is_online = TRUE:
    "🟢 Online now · Usually responds in 5 min"
  Else check avail_days and avail_from/avail_to:
    If available later today: "🟡 Available from Xam today"
    If available tomorrow: "🟡 Available tomorrow from Xam"
    Else: "⚫ Next available: [next available day]"
  
  Subscribe to worker_profiles realtime for live updates

PRICING TABLE:
  "Suresh's Prices" heading
  
  Fetch: SELECT wp.*, mp.display_name
    FROM worker_pricing wp
    JOIN market_pricing mp ON wp.problem_type = mp.problem_type
    WHERE wp.worker_id = $workerId
    ORDER BY wp.price_min
  
  Table rows (one per service):
    Left: display_name (show in user's language)
    Right: "₹{price_min} – ₹{price_max}"
    
  Separator row:
    "+ Visit charge: ₹49 (0–3km) / ₹79 (3–7km)"
  
  Note below table (italic, small):
    "Final price quoted after worker sees the problem.
    You approve before work starts. Pay only after job done."

PORTFOLIO (if worker has photos):
  "Recent Work" heading + count "(12 photos)"
  
  2-column photo grid, 160px × 160px each
  Photos from a worker_photos table (create this):
    CREATE TABLE worker_photos (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      worker_id UUID REFERENCES worker_profiles(id),
      photo_url TEXT NOT NULL,
      caption TEXT,
      job_id UUID,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  
  Tap photo: lightbox full-screen view
  "No photos yet" empty state if none

REVIEWS SECTION:
  Rating breakdown:
    "4.9" Syne 800 40px brand color
    5 filled star icons
    
    Bar chart (5 rows):
      5★ ████████████████ 89% (real from reviews table)
      4★ ████ 8%
      3★ ██ 3%
      2★ 0%
      1★ 0%
  
  Review tags (top mentioned):
    SELECT unnest(positive_tags) as tag, COUNT(*) as count
    FROM reviews WHERE worker_id = $workerId
    GROUP BY tag ORDER BY count DESC LIMIT 5
    
    Show as: "✓ On time (45)" "✓ Clean work (38)" etc.
  
  Review cards (most recent 3, then "See all 312 reviews"):
    Each card: hirer avatar + name + date + rating + comment
    Show tags as small chips below comment
    If voice review: play button (60px wide)

STICKY BOTTOM ACTION BAR:
  Always visible, 72px height, bg-app with blur
  Left: "from ₹{minimum price across all services}"
  Right:
    [Book for Later] ghost button 44px
    [Book Now →] primary button 56px
  
  "Book Now" → starts SOS flow with this specific worker pre-selected
  "Book for Later" → /hirer/book/{workerId}

DELIVERABLE:
- Real pricing table from worker_pricing table
- Real reviews from reviews table
- Real availability status (live)
- Portfolio photos if any exist
- Both booking buttons work
- Share button generates shareable link
```

---

# ════════════════════════════════════════════════
# BLOCK G — DISPATCH + TRACKING BACKEND
# ════════════════════════════════════════════════

## PROMPT G-01 — LIVE TRACKING SCREEN

```
You are building the live GPS tracking screen.
This is what hirers see while worker is coming.
Reference: Uber's tracking screen exactly.

Route: /hirer/tracking/[bookingId]

LAYOUT:

MAP (65% of screen height):
  Mapbox dark-v11 style
  Full width, 0 margins
  No map controls
  
  Shows:
    Worker pin: 40px circle, trade color bg, trade emoji, rotates with heading
    Home pin: green marker at hirer's location
    Route line: orange #FF6B00, 4px width, between worker and home
  
  Camera auto-fits both pins (fitBounds with 60px padding)
  
  Floating status chip (center-top of map):
    "🔧 Suresh · 8 min away" 
    bg: rgba(8,8,8,0.85), border: border-md, rounded-full

SUBSCRIBE TO WORKER LOCATION:
  const channel = supabase
    .channel('tracking-' + bookingId)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'worker_locations',
      filter: `booking_id=eq.${bookingId}`
    }, async (payload) => {
      const { latitude, longitude, heading } = payload.new
      
      // Update worker pin position (smooth animation)
      updateWorkerPosition(latitude, longitude, heading)
      
      // Get route + ETA from Mapbox (cached 30s)
      const eta = await getETA(longitude, latitude, hirerLng, hirerLat)
      setEta(eta)
      
      // Update route on map
      updateRoute(longitude, latitude, hirerLng, hirerLat)
    })
    .subscribe()

ALSO SUBSCRIBE TO BOOKING STATUS:
  supabase.channel('booking-' + bookingId)
    .on('postgres_changes', {
      event: 'UPDATE', table: 'bookings',
      filter: `id=eq.${bookingId}`
    }, (payload) => {
      setBookingStatus(payload.new.status)
      
      if (payload.new.status === 'arrived') {
        showToast('Suresh has arrived at your location', 'success')
        triggerHaptic('success')
      }
      if (payload.new.status === 'quote_sent') {
        showQuoteApprovalModal(payload.new)
      }
      if (payload.new.status === 'completed') {
        showJobCompleteScreen()
      }
    })
    .subscribe()

BOTTOM SHEET (fixed 35%, no drag):
  ETA ROW:
    Left: "{eta}" Syne 800 40px brand + " min" 14px
    Right: Progress bar (4 stages)
      Active: brand-500 | Inactive: bg-3
      Labels: Confirmed · En Route · Arrived · Done

  WORKER ROW:
    Avatar 48px | Name PJS 800 | Trade + "⭐ X.X" | ₹{estimated} right

  ACTION BUTTONS (3 equal):
    [📞 Call] → masked call (Exotel/masked number)
    [💬 Chat] → /hirer/chat/[bookingId]
    [✕ Cancel] → confirmation modal → /api/bookings/cancel

  STATUS TOASTS (auto-appear at bottom, 3s dismiss):
    "Suresh is on the way" (on en_route)
    "Suresh has arrived!" (on arrived) — green, 5s
    "Suresh has sent a quote" (on quote_sent) — brand, no dismiss

QUOTE APPROVAL MODAL (cannot dismiss, appears on quote_sent):
  Full-screen overlay, bg rgba(0,0,0,0.9)
  White card (rounded-xl, 24px margin)
  
  "Suresh sent a quote"
  Diagnosis: worker's diagnosis_note text
  Before photos: scrollable row (thumbnails)
  
  Price breakdown:
    Labour: ₹{worker_quote}
    Parts: ₹{parts_cost} (show itemized if > 0)
    Platform fee: ₹{platform_fee}
    ─────────────────
    Total more to pay: ₹{total_amount - visit_charge}
  
  [Approve & Pay ₹X →] success primary
    → Razorpay payment for remaining amount
    → On success: POST /api/bookings/approve-quote
  
  [Decline] ghost danger
    → POST /api/bookings/decline-quote
    → Modal closes, booking status back to 'arrived'

DELIVERABLE:
- Real Mapbox map with real worker pin moving
- Real ETA updating every 15 seconds
- Status transitions trigger correct UI changes
- Quote approval modal appears and payments work
- Call/chat/cancel buttons all functional
```

---

## PROMPT G-02 — DISPATCH BACKEND (All API Routes)

```
You are building all dispatch-related API routes.
These are the core of the entire product.

FILE: app/api/dispatch/

POST /api/dispatch/sos
  Import: supabase (service role), sendFCM, sendWhatsApp
  
  Steps (must complete in under 3 seconds):
  1. Validate request (userId, lat, lng required)
  2. Map problemType to trade using tradeMap object
  3. Get emergency pricing: SELECT * FROM market_pricing WHERE problem_type=$1
  4. Create job record (job_type='sos', urgency='emergency')
  5. Find nearby workers: call get_nearby_workers RPC (radius 15km for SOS)
  6. If workers.length === 0: UPDATE job status='no_workers', return {status:'no_workers'}
  7. Calculate visit charge by distance:
     nearest worker distance < 3km → ₹49
     3-7km → ₹79
     7-15km → ₹119
  8. INSERT job_alerts for all workers (parallel, not sequential)
  9. Send FCM to all workers (Promise.allSettled — don't fail if one fails)
  10. Send WhatsApp to first 5 workers (async, don't await)
  11. Return {jobId, status:'searching', workersNotified, estimatedWait}

POST /api/dispatch/accept
  Input: { alertId }
  userId from headers (x-user-id)
  
  Call supabase.rpc('accept_job_alert', { p_alert_id, p_worker_id })
  
  If error (job already taken):
    Return 409 { success: false, reason: 'already_taken' }
  
  On success:
    Get hirer details (name, fcm_token, phone)
    Get worker details (name)
    
    Send to hirer:
      FCM: "✅ {worker.name} is on the way!" title
      WhatsApp: kaizy_booking_confirmed template
    
    Return { success: true, bookingId, jobId }

POST /api/dispatch/later
  Input: { workerId, lat, lng, address, landmark, trade, problemType,
           description, photos, scheduledFor }
  
  Check no conflicts:
    SELECT COUNT(*) FROM bookings WHERE worker_id=$workerId
    AND scheduled_for BETWEEN $scheduledFor AND $scheduledFor + INTERVAL '2 hours'
    AND status NOT IN ('cancelled','refunded')
  
  If conflicts > 0: return 409 { error: 'slot_unavailable' }
  
  Create job (job_type='later', status='matched')
  Create booking (status='accepted', scheduled_for)
  
  Get visit charge (same zone logic as SOS)
  Create Razorpay order for visit_charge amount
  
  Send FCM to worker: "📅 New Scheduled Booking"
  Send WhatsApp to worker with date/time
  
  Return { bookingId, orderId, amount: visitCharge }

PUT /api/dispatch/status
  Input: { bookingId, status }
  Allowed transitions by role:
    worker can set: en_route, arrived, working, completed
    hirer can set: confirmed (job complete), cancelled
    
  Update bookings table + set relevant timestamp
  
  Status-specific side effects:
    en_route → set departed_at, reveal full address to worker
    arrived → set arrived_at, notify hirer
    completed → set completed_at, set auto_release_at = NOW()+48h,
                notify hirer to confirm
    confirmed → set confirmed_at, call releaseToWorker(bookingId)

POST /api/dispatch/quote
  Input: { bookingId, workerQuote, partsCost, diagnosisNote, beforePhotos }
  
  Calculate:
    platformFee = Math.round((workerQuote + partsCost) * 0.10)
    kaizyContribution = 5
    totalAmount = workerQuote + partsCost + platformFee + 5 + 5
    netToWorker = workerQuote + partsCost - kaizyContribution
    
  UPDATE bookings SET worker_quote, parts_cost, platform_fee,
    total_amount, net_to_worker, diagnosis_note, before_photos,
    status='quote_sent', quote_sent_at=NOW()
  
  Notify hirer via FCM (realtime handles UI, this is backup notification)
  
  Return { success: true, totalAmount, netToWorker }

POST /api/dispatch/approve-quote
  Input: { bookingId }
  
  Fetch booking total_amount and visit_charge
  Remaining = total_amount - visit_charge
  
  Create Razorpay order for remaining amount
  
  UPDATE bookings SET status='quote_approved', quote_approved_at=NOW()
  
  Return { orderId, amount: remaining }

DELIVERABLE:
- All 6 API routes functional
- SOS dispatch tested with real FCM push
- Accept is atomic (run concurrent test)
- Status transitions save correct timestamps
- Quote calculation is correct
```

---

# ════════════════════════════════════════════════
# BLOCK H — ACTIVE JOB + REVIEW
# ════════════════════════════════════════════════

## PROMPT H-01 — ACTIVE JOB SCREEN (Worker Side)

```
You are building the active job screen for workers.
After accepting a job, this is what the worker sees.
It guides them through the entire job from departure to payment.

Route: /worker/job/[bookingId]

STATE MACHINE — 6 states, 6 different UIs:

FETCH on mount:
  const { data: booking } = await supabase
    .from('bookings')
    .select('*, jobs(*, users(*)), users(*)')
    .eq('id', bookingId).single()
  
  Subscribe to realtime changes on this booking

STATE 1 — status = 'accepted':
  Show: Job details (problem type, hirer name, address area only)
  Map: Mapbox showing route from worker's GPS to job location
  
  "I'm Departing →" button (primary, full width)
  On tap:
    PUT /api/dispatch/status { bookingId, status: 'en_route' }
    Start location tracking (useLocationTracking hook)
    Reveal full address (show complete address now)
    Open Google Maps navigation: 
      window.open(`https://maps.google.com/?daddr=${lat},${lng}`)

STATE 2 — status = 'en_route':
  Show: Full address + Navigate button
  Map: Current position with route to destination
  "I've Arrived" button
  On tap:
    PUT /api/dispatch/status { bookingId, status: 'arrived' }
    Stop continuous navigation, show diagnosis form

STATE 3 — status = 'arrived':
  Show: "Take before photos and assess the problem"
  
  DIAGNOSIS FORM:
    Before photos (required):
      Camera button → takes photos via device camera
      Show thumbnails of captured photos
      Min 2 photos required before continuing
      Upload to S3: jobs/{bookingId}/before/{timestamp}.jpg
    
    Problem found (text input):
      "What did you find?"
      Pre-suggest based on problem_type selected by hirer
    
    Labour charge:
      Number input with ₹ prefix
      Pre-filled with worker's price_min for this problem_type
      Range indicator: "Your rate: ₹{min}–₹{max}"
    
    Parts needed? (toggle):
      Default: OFF
      If ON: Show repeating rows:
        [Part name input] [₹ price] [Remove ×]
        [+ Add another part] button
    
    Total (auto-calculated, non-editable):
      "Labour: ₹X + Parts: ₹Y = ₹Z"
      "Worker receives: ₹{Z - 5}" (after ₹5 Kaizy contribution)
    
    "Send Quote to Hirer" button
    Disabled until: 2+ photos + labour entered
    
    On send: POST /api/dispatch/quote { bookingId, workerQuote, partsCost, 
      diagnosisNote, beforePhotos }

STATE 4 — status = 'quote_sent':
  Show: "Waiting for hirer to approve your quote..."
  Display the quote you sent
  Spinner animation
  
  Subscribe to bookings → when status changes to 'quote_approved':
    Show: "Quote approved! ✓ Start the work now."
    "Start Work" button appears

STATE 5 — status = 'working':
  Show: Timer running "Working for 0:42"
  Display approved amount: "Approved: ₹{worker_quote + parts_cost}"
  
  [Chat with Hirer] button
  [Add More Parts] button (if discovered during work):
    Same parts form as before
    New parts require hirer re-approval (send new quote)
  
  "Mark Job Complete" button (secondary, less prominent)
  On tap: confirmation dialog "Have you finished the work?"
  
  If confirmed:
    After photos required:
      Camera button → min 2 after photos
      Upload to S3: jobs/{bookingId}/after/{timestamp}.jpg
    
    "Confirm Complete" button
    PUT /api/dispatch/status { bookingId, status: 'completed',
      afterPhotos: [urls] }

STATE 6 — status = 'completed':
  Show: "Waiting for hirer to confirm..."
  "Payment of ₹{net_to_worker} will be released when hirer confirms"
  "Auto-released in 48 hours if hirer doesn't respond"
  
  When status changes to 'confirmed':
    Navigate to /worker/payment-received?amount={net_to_worker}

PAYMENT RECEIVED SCREEN:
  Full screen celebration
  Coin icon animation
  "₹{net_to_worker}" Syne 800 48px brand color
  "Sent to {upi_id}"
  "View Earnings →" button
  "Next Job →" button → /worker

DELIVERABLE:
- All 6 states render correct UI
- Transitions happen via realtime subscription
- Photos upload to S3
- Quote sends to hirer
- Timer runs accurately
- Payment received screen appears after confirmation
```

---

## PROMPT H-02 — REVIEW SYSTEM (Both Sides)

```
You are building the review system.
Reviews are the trust engine. Both sides review each other.
Neither review is optional if we want trust to scale.

HIRER REVIEW SCREEN — appears after confirming job complete:

Route: /hirer/review/[bookingId]

Auto-navigate here after "Confirm & Release Payment" is tapped.
Show payment release first (1s animation), then this screen.

"How was {workerName}'s work?" heading

Worker recap:
  Avatar + Name + "Electrician · {jobTitle}"

STAR RATING:
  5 stars, all empty on mount
  Tap fills from left (1 to 5)
  On each star tap: spring scale animation (1.3 → 1.0)
  Selected stars: brand-500 #FF6B00
  Empty stars: border-default gray

QUICK TAGS (multi-select, appear after star rating):
  If 4-5 stars selected: show positive tags
    [✓ On time] [✓ Clean work] [✓ Polite] [✓ Fair price]
    [✓ Professional] [✓ Thorough] [✓ Would hire again]
  
  If 1-3 stars: show negative tags
    [Late arrival] [Overcharged] [Incomplete work] 
    [Unprofessional] [Wrong diagnosis] [Rude]
  
  Selected tag: brand bg, white text
  Unselected: bg-2, text-md

WRITTEN REVIEW:
  Text area: "Tell others about your experience (optional)"
  Placeholder: "What went well? Any problems?"
  Max 500 chars, char count shown
  Supports Tamil/Hindi/English

VOICE REVIEW:
  "🎙️ Record a voice review instead"
  Tap: starts 60-second recording
  Waveform animation while recording
  "Done" button stops recording
  Plays back for confirmation before submitting
  Upload audio to S3: reviews/{bookingId}/voice.mp3

"Submit Review" primary button
  Enabled when: at least rating entered
  
  On submit:
    INSERT into reviews (booking_id, reviewer_id, worker_id, rating,
      positive_tags, negative_tags, comment, voice_url)
    
    Trigger rating recalculation (via DB trigger already set up)
    
    Navigate to: /hirer (home) with success toast
    "Review submitted. ₹{net_to_worker} sent to {workerName} ✓"

WORKER REVIEW SCREEN — appears for worker after payment received:

Route: /worker/review-hirer/[bookingId]

Simpler than hirer review (workers rate hirers too, but with less detail):

"How was {hirerName} as a customer?"

3-star rating (not 5 — simpler for workers)
Quick tags:
  Positive: [Welcoming] [Clear instructions] [Easy to find] [Paid promptly]
  Negative: [Difficult to find] [Unclear about problem] [Hostile] [Haggled price]

"Submit" button → INSERT into hirer_reviews table
(Separate table, not same as worker reviews)
Navigate to /worker home

DELIVERABLE:
- Both review screens functional
- Reviews save to correct tables
- Worker rating recalculates via DB trigger
- Voice recording uploads to S3
- Navigation flows work correctly post-review
```

---

# ════════════════════════════════════════════════
# BLOCK I — MY JOBS + NOTIFICATIONS
# ════════════════════════════════════════════════

## PROMPT I-01 — MY JOBS SCREEN (Both Roles)

```
You are building the My Jobs screen for both hirers and workers.
Currently this shows static fake data. Replace everything.

HIRER MY JOBS — /hirer/my-jobs:

3 tabs: [Active] [Upcoming] [History]

ACTIVE TAB:
  Query: SELECT * FROM bookings WHERE hirer_id=$userId
    AND status IN ('accepted','en_route','arrived','quote_sent',
                   'quote_approved','working','completed')
    ORDER BY created_at DESC
  
  If empty: "No active bookings" illustration
  
  For each active booking: large status card
    Worker photo + Name + Trade
    Job type + Problem type
    Status badge (animated dot + current status label)
    Progress bar: 4 stages showing current
    
    Context-specific actions:
      en_route: [Track Live] button → /hirer/tracking/[bookingId]
      arrived, quote_sent: [View Quote] if quote_sent
      working: [Chat] button
      completed: [Confirm Job Done] button

UPCOMING TAB:
  Query: status = 'accepted' AND scheduled_for > NOW()
  
  Each card:
    Date badge (prominent): "Tomorrow · Sat 15 Mar"
    Time: "10:00 AM – 12:00 PM (estimated)"
    Worker: avatar + name + trade
    Problem: problem type label
    Status: "Confirmed ✓" green | "Awaiting confirmation" amber
    
    [Reschedule] ghost button → opens time slot picker
    [Cancel] ghost danger button
    
    If status = 'awaiting confirmation' (worker hasn't confirmed):
      "Worker must confirm by 8pm today"
      Amber warning bar

HISTORY TAB:
  Query: status IN ('confirmed','cancelled','refunded')
    ORDER BY updated_at DESC LIMIT 50
  
  Paginated list, 20 per page
  
  Each card:
    Trade emoji + Problem type + Date completed
    Worker name + Rating given (stars, if reviewed)
    Amount paid: "₹450" 
    Status chip: "Completed" green | "Cancelled" gray | "Refunded" amber
    
    [Book Again] ghost button
      → Pre-fills booking form with same worker and problem type
      → Checks if worker is still active
    
    [View Receipt] → shows payment breakdown modal
    If not reviewed: "Rate your experience →" brand text link

══════════════════════════════════

WORKER MY JOBS — /worker/my-jobs:

4 tabs: [Active] [Upcoming] [History] [Earnings]

ACTIVE TAB:
  Query: status IN ('accepted','en_route','arrived','quote_sent',
                    'quote_approved','working','completed')
    AND worker_id = $userId
  
  Current active job card (large):
    Address (if departed)
    Problem type + Hirer name
    Earnings: "₹{estimated}" or "₹{quote}" if quote approved
    [Continue Job →] button → /worker/job/[bookingId]

UPCOMING TAB:
  Scheduled bookings (confirmed by worker)
  
  Each card:
    Date/time chip: "Tomorrow 10am" (colored by urgency)
    Problem + Address area (NOT full address until 1hr before)
    "₹{estimated}" earnings
    
    If not confirmed: amber "Confirm this booking" prominent
      [Confirm] | [Can't make it] buttons
      
    If confirmed: green "Confirmed ✓"
    Full address revealed: 1 hour before scheduled_for
      (client-side: check if NOW() > scheduled_for - 1hr)

HISTORY TAB:
  All completed bookings
  Earnings per job shown prominently
  Rating received (if reviewed)
  [View Details] → booking breakdown

EARNINGS TAB:
  This replaces the current earnings screen.
  Period toggle: Today | Week | Month
  
  Total: Syne 800 36px brand color
  Job count: PJS 400
  Bar chart: 7-day trend (recharts library)
  
  Transaction list (from bookings WHERE status='confirmed'):
    Each row: hirer name + problem + date + amount (green)
    "Pending" amber if not yet released
  
  "Withdraw" button → links to bank account settings

DELIVERABLE:
- Both My Jobs screens show real data
- All tabs functional with correct queries
- Active job card leads to correct screen
- Book Again pre-fills correctly
- Earnings tab shows real calculations
```

---

## PROMPT I-02 — NOTIFICATIONS (All 8 Types Working)

```
You are making the notifications screen real.
Currently: static fake data, Accept/Decline do nothing.

Replace everything:

NOTIFICATION TYPES AND WHAT EACH MUST DO:

1. JOB_ALERT (worker receives):
   Card has: countdown timer (real, from expires_at)
   Trade + earnings + distance
   [✓ Accept] and [✗ Decline] buttons
   
   Accept button:
     POST /api/dispatch/accept { alertId }
     If success: navigate to /worker/job/[bookingId]
     If 409 (already taken): show "Job was taken by another worker"
                              gray out card, show "Expired" label
   
   Decline button:
     PUT /api/alerts/decline { alertId, reason: 'not_available' }
     Card shows "Declined" label, moves to bottom of list
   
   When expires_at passes:
     Card grays out automatically (compare timestamps each second)
     Shows "Expired" label

2. BOOKING_CONFIRMED (hirer receives):
   "✅ {workerName} accepted your job · {eta} min away"
   [Track Now →] button → /hirer/tracking/[bookingId]

3. WORKER_EN_ROUTE (hirer):
   "🚗 {workerName} is on the way · {eta} min"
   [Track Live] → /hirer/tracking/[bookingId]

4. WORKER_ARRIVED (hirer):
   "📍 {workerName} has arrived"
   [Open App] → /hirer/tracking/[bookingId]

5. QUOTE_RECEIVED (hirer):
   "💬 {workerName} sent a quote: ₹{amount}"
   [Approve] inline button → payment screen
   [View Details] → /hirer/tracking/[bookingId]

6. PAYMENT_RECEIVED (worker):
   "💰 ₹{amount} credited for {jobTitle}"
   [View Earnings] → /worker/my-jobs earnings tab

7. REVIEW_REQUEST (hirer):
   "⭐ Rate your experience with {workerName}"
   [Rate Now →] → /hirer/review/[bookingId]

8. SYSTEM_ALERT:
   Verification approved, KaazyScore update, loan offer
   No action button. [Dismiss] only.

REAL-TIME NOTIFICATION LIST:

Fetch on mount:
  SELECT * FROM notifications WHERE user_id=$userId
  ORDER BY created_at DESC LIMIT 50

Subscribe to new notifications:
  supabase.channel('notifs-' + userId)
    .on('postgres_changes', {
      event: 'INSERT', table: 'notifications',
      filter: `user_id=eq.${userId}`
    }, (payload) => {
      setNotifications(prev => [payload.new, ...prev])
      // Update badge count
      setBadgeCount(prev => prev + 1)
    })
    .subscribe()

GROUPING:
  "Today" header → notifications from today
  "Yesterday" header → yesterday
  "Earlier" header → older

UNREAD STATE:
  Unread: bg-2 with left border 3px brand-500
  Read: bg-1, no border
  
  Mark as read: PUT /api/notifications/read { notificationId }
  Mark all read: PUT /api/notifications/read-all

NAV BADGE:
  Show count on My Jobs tab icon
  Clear when notifications screen opened

DELIVERABLE:
- All 8 notification types render correct UI
- Accept/Decline buttons perform real actions
- Real-time new notifications appear without refresh
- Badge count on nav tab accurate
- Mark read/unread works
```

---

# ════════════════════════════════════════════════
# BLOCK J — KONNECTBOT + SETTINGS
# ════════════════════════════════════════════════

## PROMPT J-01 — KONNECTBOT (Real AI, Not Shell)

```
You are connecting KonnectBot to a real Claude API backend.
Currently: the bot does nothing. Quick reply buttons are decorative.
Required: Real responses, real user context, real actions.

BACKEND — /api/bot/chat:

import Anthropic from '@anthropic-ai/sdk'
const claude = new Anthropic()

export async function POST(req: Request) {
  const userId = req.headers.get('x-user-id')
  const { message, language } = await req.json()
  
  // Fetch context in parallel
  const [user, recentBookings, earnings] = await Promise.all([
    supabase.from('users').select('*, worker_profiles(*)')
      .eq('id', userId).single().then(r => r.data),
    supabase.from('bookings')
      .select('status, total_amount, created_at, jobs(trade, problem_type)')
      .or(`hirer_id.eq.${userId},worker_id.eq.${userId}`)
      .order('created_at', { ascending: false }).limit(5)
      .then(r => r.data || []),
    supabase.from('bookings').select('net_to_worker')
      .eq('worker_id', userId).eq('status', 'confirmed')
      .gte('created_at', new Date(Date.now() - 30*86400000).toISOString())
      .then(r => r.data?.reduce((s,b) => s + (b.net_to_worker || 0), 0) || 0)
  ])
  
  const langMap: Record<string, string> = {
    ta: 'Tamil', hi: 'Hindi', te: 'Telugu', en: 'English'
  }
  
  const system = `You are KonnectBot — the AI assistant inside Kaizy app.
Kaizy connects hirers with verified skilled workers in India.
You speak like a helpful elder sibling. Warm, direct, never robotic.

USER CONTEXT:
Name: ${user?.name}
Type: ${user?.user_type}
${user?.user_type === 'worker' ? `
Trade: ${user?.worker_profiles?.trade_primary}
KaazyScore: ${user?.worker_profiles?.kaizy_score}
Online now: ${user?.worker_profiles?.is_online}
Rating: ${user?.worker_profiles?.avg_rating}⭐
This month earnings: ₹${Math.round(earnings)}
Total jobs done: ${user?.worker_profiles?.total_jobs}
Recent jobs: ${recentBookings.length}` : `
Recent bookings: ${recentBookings.length}`}

LANGUAGE: Respond in ${langMap[language] || 'English'}.
Max 80 words per response. Be specific, not generic.
If asked about payments/disputes: direct to support@kaizy.in
Never share other users' private data.
If worker asks "how to get more jobs": give actionable tips based on their profile.
If hirer asks "where is my worker": check their active booking status.`
  
  const response = await claude.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 200,
    system,
    messages: [{ role: 'user', content: message }]
  })
  
  return Response.json({ reply: response.content[0].text })
}

FRONTEND — QUICK REPLY BUTTONS (must DO something):

For WORKERS:
  "🔍 Find me a job" → triggers nearby job search, shows results in chat
  "💰 My earnings today" → fetches and displays real earnings
  "📊 My KaazyScore" → shows score + what it unlocks
  "📞 Talk to support" → opens WhatsApp: wa.me/91XXXXXXXXXX

For HIRERS:
  "📋 My active booking" → fetches and shows current booking status in chat
  "🆘 Emergency help" → navigates to /hirer/sos
  "💰 How does payment work?" → bot explains escrow in their language
  "📞 Talk to support" → opens WhatsApp support

LANGUAGE SWITCHER:
  [Tamil] [Hindi] [Telugu] [English] chips at top
  Selected chip: brand-500 border, brand-tint bg
  On switch: clear chat history, greet in new language

CHAT RENDERING:
  User messages: right-aligned, brand-500 bg (#FF6B00), white text
  Bot messages: left-aligned, bg-2 (#1A1A1C), text-hi
  Typing indicator: 3 animated dots while waiting for response
  Auto-scroll to bottom on new message

DELIVERABLE:
- Real Claude API responses in 3 seconds or less
- Context shows real user data (earnings, score, jobs)
- Quick reply buttons perform real actions
- Language switching works
- Chat history persists during session
```

---

## PROMPT J-02 — SETTINGS (All Options Functional)

```
You are making every settings option functional.
Currently most are dead links.

Route: /[role]/settings

SECTIONS AND WHAT EACH MUST DO:

PROFILE SECTION:
  "Edit Profile" → in-line edit (no new screen):
    Name input (pre-filled from users.name)
    Photo: tap to change (camera or gallery)
    On save: UPDATE users SET name, profile_photo
    Show: save indicator animation

  "Verification Status" → shows real verification_lvl:
    Each level with check or X:
    ○ Phone verified (always done after OTP)
    ○ Profile photo (check if users.profile_photo not null)
    ○ Government ID (check verification_lvl >= 2)
    ○ Skill certificate (check cert_verified = true)
    
    CTA for incomplete: "Complete verification → earn 3x more jobs"

APPEARANCE SECTION:
  Theme toggle:
    Dark / Light / System (3-option radio)
    On change: apply CSS class to html element immediately
    Store in localStorage: kaizy_theme
    
    Dark: html.dark class → all dark CSS vars apply
    Light: html.light class → all light CSS vars apply
    System: use prefers-color-scheme media query
  
  Language:
    Chips: Tamil | Hindi | Telugu | Bengali | Kannada | English
    On change: store in localStorage + users.language
    Re-render all labels in new language

NOTIFICATIONS SECTION (functional toggles):
  Store all in users.notification_prefs (JSONB column — add if missing):
    ALTER TABLE users ADD COLUMN IF NOT EXISTS
    notification_prefs JSONB DEFAULT '{
      "push_job_alerts": true,
      "push_bookings": true,
      "push_payments": true,
      "whatsapp_alerts": true,
      "whatsapp_bookings": true
    }';
  
  Each toggle: UPDATE users SET notification_prefs = notification_prefs || '{"key": value}'
  Payment notifications: cannot be turned off (no toggle, just label "Always on")

PAYMENT SECTION (for workers):
  "My UPI ID":
    Current UPI displayed: "raju@upi"
    [Change] button → UPI input with verification (same as onboarding flow)
  
  "Payout History" → list from bookings WHERE payment_status='settled'

WORKER-ONLY SECTION:
  "My Pricing" → shows pricing table (same as onboarding screen 3)
    Each row is editable
    Save: UPDATE worker_pricing SET price_min, price_max
  
  "My Availability" → shows availability form (same as onboarding screen 5)
    Save: UPDATE worker_profiles SET avail_days, avail_from, avail_to, night_available

PRIVACY SECTION:
  "Download My Data" → POST /api/privacy/export
    Generate JSON of all user data
    Email to user's registered number via WhatsApp
  
  "Delete Account" → two-step:
    Step 1: "Are you sure? Your KaazyScore and job history will be lost."
    Step 2: Type "DELETE" to confirm
    On confirm: soft delete (set users.is_active = FALSE, schedule hard delete 30 days)
    (DPDP Act compliance)

SUPPORT SECTION:
  "Help Center" → /help (FAQ page, works offline)
  "Chat Support" → window.open('https://wa.me/91XXXXXXXXXX')
  "Call Support" → window.open('tel:1800XXXXXX')
  "Report Bug" → simple form: category + description + optional screenshot
    Saves to a bug_reports table

DELIVERABLE:
- Theme toggle changes theme instantly and persists
- Language toggle changes all labels
- All notification toggles save to DB
- Worker pricing editable from settings
- Delete account flow complete with data scheduling
- Support links open correct apps
```

---

# ════════════════════════════════════════════════
# BLOCK K — PERFORMANCE + FINAL POLISH
# ════════════════════════════════════════════════

## PROMPT K-01 — PERFORMANCE (Fast on Budget Phones)

```
You are optimizing Kaizy to load fast on Redmi 9A (2GB RAM)
on a slow 3G connection. This is your target device.
Reference: Blinkit loads in under 2 seconds on the same phone.

OPTIMIZATION 1 — BUNDLE SIZE:
Run: npx @next/bundle-analyzer
Target: < 5MB total JS

Remove from client bundle (move to server or lazy load):
  mapbox-gl → dynamic import, only on tracking/home screens
  @anthropic-ai/sdk → server only (never in client)
  
Dynamic imports for heavy components:
  const TrackingMap = dynamic(() => import('@/components/TrackingMap'), {
    ssr: false,
    loading: () => <div className="skeleton" style={{height:'65vh'}} />
  })

OPTIMIZATION 2 — IMAGE OPTIMIZATION:
All profile photos: use Next.js <Image> component
  sizes: "(max-width: 480px) 80px, 160px"
  quality: 75
  placeholder: "blur"
  
Lazy load below-fold images:
  loading="lazy" on all img tags below first screen
  Only load worker card photos when scrolled near

OPTIMIZATION 3 — DATA FETCHING:
Use SWR for all repeated data:
  npm install swr
  
  Workers: cache 30 seconds, refresh on window focus
  Earnings: cache 60 seconds
  Market pricing: cache 1 week (rarely changes)

Prefetch likely next page:
  On hover/touch of booking button:
    router.prefetch('/hirer/booking')

OPTIMIZATION 4 — MAP PERFORMANCE:
Mapbox is the heaviest component.
  Initialize map only when component is in viewport
  Remove all map controls (zoom, compass, etc.)
  Limit marker count: show max 20 worker dots
  Cluster markers when zoomed out: use mapbox-gl-cluster

OPTIMIZATION 5 — OFFLINE CACHE:
Use next-pwa (service worker):
  npm install next-pwa
  
  Cache for offline:
    All static assets (JS, CSS, images)
    /hirer/profile page
    /help page (FAQ)
    Market pricing data
  
  Show offline banner:
    Fixed top bar: "You're offline — some features limited"
    Appears when navigator.onLine = false

OPTIMIZATION 6 — CRITICAL METRICS TO HIT:
  First Contentful Paint: < 2s on 3G (currently unknown)
  Time to Interactive: < 4s on 3G
  Largest Contentful Paint: < 3s
  
  Run: npx lighthouse https://kaizyy.vercel.app --preset mobile
  Target: Performance score > 80

DELIVERABLE:
- Bundle size < 5MB (verified with analyzer)
- Lighthouse mobile performance > 80
- App loads on Redmi 9A in under 3 seconds on 3G
- No console errors in production
- Offline banner shows when disconnected
```

---

## PROMPT K-02 — ERROR STATES (Every Failure Handled)

```
You are building every error state in Kaizy.
A well-handled error keeps the user in the app.
A generic "Something went wrong" makes them uninstall.

RULE: Every error state must have:
  1. Clear icon or illustration (not just text)
  2. What happened (plain language)
  3. What to do next (one action)

BUILD THESE ERROR COMPONENTS:

1. NoInternet:
   Icon: WiFi crossed out (SVG, 64px, --text-lo)
   Title: "No Internet Connection"
   Body: "Check your WiFi or mobile data"
   Action: "Try Again" button → window.location.reload()
   
   Trigger: useEffect listening to window online/offline events
   Show as: full-screen overlay when offline

2. NoWorkers (SOS/search):
   Icon: sleeping face emoji, 64px
   Title: "No workers nearby right now"
   Body: "Workers are usually online from 8am. Morning bookings fill up fast."
   Action 1: "Notify me when available" (primary)
   Action 2: "Try a different service" (ghost)

3. GPSFailed (booking/SOS):
   Icon: location pin with X
   Title: "Couldn't detect your location"
   Body: "Allow location access for automatic detection"
   Action 1: "Open Settings" (deep links to browser/app location settings)
   Action 2: "Enter address manually" (ghost, reveals text input)

4. PaymentFailed:
   Icon: card with X (SVG)
   Title: "Payment didn't go through"
   Body: "Your money was not charged. Try again or use a different method."
   Action: "Try Again" (re-opens Razorpay)
   Important: Always clarify no money was taken

5. WorkerCancelled (hirer sees this):
   Brief animation: red flash
   Title: "Worker cancelled"
   Body: "We're finding you another worker right now..."
   Auto-trigger: re-dispatch API call
   Show progress: "Searching nearby workers..."
   
   If new worker found: transition to tracking
   If not: full refund message + ₹50 credit applied

6. OTPFailed (multiple states):
   wrong_otp: boxes shake + red border + "Wrong OTP. X attempts left"
   expired: "OTP expired. Request a new one" + auto-clear boxes
   blocked: "Too many attempts. Request a new OTP after 10 minutes"
   rate_limited: "You've requested too many OTPs. Try again in 1 hour"

7. BookingConflict (later booking, slot taken):
   "That time slot is no longer available"
   Show: alternative slots for same day
   Worker's next 3 available times as chips

8. UPIFailed (worker onboarding):
   "UPI ID not found"
   Body: "Double-check the format: name@upi, number@paytm"
   Show: common UPI format examples

9. SessionExpired:
   Detect: 401 from any API
   Show: "Your session has expired"
   Action: "Log in again" → /login
   (Don't lose their current page — redirect back after login)

10. GenericError (catch-all):
    Never show a raw error message or stack trace
    Title: "Something didn't work"
    Body: "This happens sometimes. Please try again."
    Action: "Try Again" + "Contact Support" (secondary)
    
    Log to Sentry: send error details for debugging
    (User never sees technical error, ops team does)

DELIVERABLE:
- All 10 error components built
- Each triggered by correct condition
- No raw JavaScript errors shown to users
- Sentry integration logging all unhandled errors
- "Try Again" actions actually retry the failed action
```

---

## PROMPT K-03 — FINAL PRODUCTION CHECKLIST

```
You are performing the final pre-launch audit of Kaizy.
Run through every item. Fix anything not passing.
Do not deploy to production until all items pass.

AUTHENTICATION:
  Test 1: New hirer signs up → reaches hirer home (zero flash)
  Test 2: New worker signs up → reaches worker home (zero flash)
  Test 3: Existing user returns → correct dashboard first paint
  Test 4: Wrong OTP → specific error message shown
  Test 5: OTP expires after 10 min → expired message shown
  Test 6: 5 wrong attempts → blocked message shown
  Test 7: Logout → cannot access protected pages

HIRER FLOW (SOS):
  Test 8: GPS detected on SOS screen within 5 seconds
  Test 9: All 6 problem types show real ETAs
  Test 10: "Find Help Now" creates job in Supabase (verify in dashboard)
  Test 11: FCM push arrives on test worker device within 10 seconds
  Test 12: Worker accepts → hirer sees "Worker confirmed" within 5 seconds
  Test 13: Map shows worker pin moving in real-time
  Test 14: ₹49 payment works (test mode → real mode)
  Test 15: Worker sends quote → hirer sees approval screen
  Test 16: Hirer approves → balance payment collected
  Test 17: Worker marks complete → hirer sees confirmation screen
  Test 18: Hirer confirms → ₹{amount} released to worker UPI in < 2 min

HIRER FLOW (LATER):
  Test 19: Worker browse shows real workers with real prices
  Test 20: Worker profile shows pricing table from worker_pricing
  Test 21: Available slots reflect worker's real schedule
  Test 22: Booking a taken slot shows "Unavailable"
  Test 23: ₹49 deposit collected and booking saved

WORKER FLOW:
  Test 24: Online toggle captures GPS on every press
  Test 25: Going online = appear on hirer's map within 30 seconds
  Test 26: Job alert arrives when SOS job created for matching trade
  Test 27: Accept button creates booking (run concurrent test: 2 workers, 1 job → only 1 wins)
  Test 28: Diagnosis form requires 2+ photos before sending quote
  Test 29: After photos required before marking complete
  Test 30: Payment received notification within 2 minutes of hirer confirm

REAL-TIME:
  Test 31: Worker location updates on hirer map every 15 seconds
  Test 32: Booking status changes appear without page refresh
  Test 33: New notifications appear without page refresh
  Test 34: Online count updates when worker toggles

PAYMENTS:
  Test 35: Razorpay GPay works (real test payment)
  Test 36: Razorpay PhonePe works
  Test 37: Invalid signature rejected (security test)
  Test 38: Double payment prevented (submit payment twice rapidly)
  Test 39: Webhook processes payment.captured event
  Test 40: Worker payout via Razorpay Route verified

PERFORMANCE:
  Test 41: Lighthouse mobile score > 80 (kaizyy.vercel.app)
  Test 42: Home screen loads in < 3s (Chrome DevTools → Network → Slow 3G)
  Test 43: No crash on Redmi 9A (use BrowserStack or real device)
  Test 44: No crash on Samsung A03
  Test 45: Bundle size < 5MB (npx @next/bundle-analyzer)

SECURITY:
  Test 46: Access /worker routes as hirer → redirected to /hirer
  Test 47: Access /hirer routes as worker → redirected to /worker
  Test 48: Access /api/payments/release without auth → 401
  Test 49: Try to view another user's booking by guessing UUID → 403
  Test 50: No sensitive data in browser console logs

FINAL:
  When all 50 tests pass: deploy to production.
  When deployed: run tests 8–18 (complete SOS flow) on production.
  If all pass: announce launch.
  If any fail: roll back, fix, re-test before re-deploying.
```

---

# MASTER EXECUTION ORDER

```
Give these to Antigravity in this exact sequence.
Each prompt must PASS its own test before you move on.

WEEK 1 — Foundation (Days 1-5):
  Day 1: A-01 (Role flash) + A-02 (Nav bugs)
  Day 2: A-03 (Skeletons) + B-01 (OTP auth)
  Day 3: C-01 (Hirer onboarding) + C-02 Part 1 (Screens 1-3)
  Day 4: C-02 Part 2 (Screens 4-6)
  Day 5: D-01 (Hirer home) + D-02 (Worker home)

WEEK 2 — Booking (Days 6-10):
  Day 6: E-01 (SOS booking)
  Day 7: E-02 (Later booking)
  Day 8: F-01 (Worker profile)
  Day 9: G-02 (Dispatch API routes)
  Day 10: RAZORPAY PAYMENTS

WEEK 3 — Real-time (Days 11-15):
  Day 11: G-01 (Live tracking screen)
  Day 12: H-01 (Active job worker flow)
  Day 13: H-02 (Reviews both sides)
  Day 14: I-01 (My Jobs screens)
  Day 15: I-02 (Notifications working)

WEEK 4 — Polish (Days 16-20):
  Day 16: J-01 (KonnectBot real AI)
  Day 17: J-02 (Settings functional)
  Day 18: K-01 (Performance)
  Day 19: K-02 (Error states)
  Day 20: K-03 (Final checklist — all 50 tests)

SHIP ON DAY 21.
```

---

*14 prompts. 20 days. 50 acceptance tests.*
*Every bug fixed. Every feature built. Every flow working.*
*The product India's skilled workers deserve.*
