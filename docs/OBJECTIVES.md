# ✅ FRONTEND OBJECTIVES — Nudge
> Work phases in strict order. Never skip ahead.
> [ ] not started | [~] in progress | [x] complete | [!] blocked
> NEVER remove entries. Only update status and append notes.

---

## 🔴 PHASE 1 — Setup & Foundation
> Goal: App boots. Tailwind works. Routing works. Supabase connected.

- [x] Initialize React + Vite project (if not already done)
- [x] Install all dependencies: tailwindcss, framer-motion, react-router-dom, @tanstack/react-query, axios, @supabase/supabase-js
- [x] Configure tailwind.config.js with Nudge design tokens from STYLE_GUIDE.md
- [x] Add Inter font via Google Fonts link in index.html
- [x] Create src/animations/presets.js with all Framer Motion presets from STYLE_GUIDE.md
- [x] Set up React Router with 4 routes: /, /verify, /onboarding, /dashboard
- [x] Create placeholder page components for all 4 routes
- [x] Configure Supabase client in src/utils/supabaseClient.js
- [x] Set up TanStack Query provider in main.jsx
- [x] Set up Axios instance in src/utils/axiosClient.js with base URL from .env
- [x] Create protected route wrapper (redirect to / if not authenticated)
- [x] Test: `npm run build` passes — 485 modules, 0 errors ✅

**Phase 1 Checkpoint → wait for "proceed"**

---

## 🟡 PHASE 2 — Auth & Onboarding Screens
> Goal: User can sign up, verify WhatsApp, connect Gmail, set schedule.

- [x] Build Landing/Sign Up page (/) — hero, stagger animation, signup form, E.164 validation, timezone auto-detect, POST /api/auth/signup ✅
- [x] Build WhatsApp Verification page (/verify) — 6-box OTP, auto-advance, paste support, auto-submit, 10-min countdown, resend (max 3), error states ✅
- [x] Build Onboarding page (/onboarding) — 3-step: Connect Gmail / Set Schedule (presets + custom) / Confirm summary. AnimatePresence step transitions. POST /api/settings → /dashboard ✅

**Phase 2 Checkpoint → wait for "proceed"**

---

## 🟢 PHASE 3 — Dashboard
> Goal: Power button works. Stats show. Logs display. Looks impressive.

- [x] Build Dashboard page (/dashboard) ✅
  - [x] Navbar: "Nudge" logo left, SettingsDropdown right (sticky top)
  - [x] Power button w-32 h-32: active=emerald+pulse-green+shadow, inactive=gray border
  - [x] whileTap scale, Framer Motion animate on state change, spinner while API in flight
  - [x] Status text animates between "active" and "paused" states (key-based re-render)
  - [x] 3 stat cards: Emails Summarized, Reminders Sent, Urgent Emails Caught — staggerContainer
  - [x] Skeleton loaders on all 3 stat cards while fetching
  - [x] Recent log feed: LogCard per entry, staggered animation, relative timestamps
  - [x] Empty state: message + context-aware copy (active vs inactive)
  - [x] TanStack Query: 30s auto-refetch, optimistic toggle update
- [x] Build Settings dropdown (SettingsDropdown.jsx)
  - [x] Profile avatar with email initials, chevron
  - [x] Signed in as + email display
  - [x] Connected Gmail address display
  - [x] "Update reminder schedule" → /onboarding
  - [x] "Sign out" → clearSession() → /

**Phase 3 Checkpoint → wait for "proceed"**

---

## 🔵 PHASE 4 — Polish & Deploy
> Goal: Bug-free, deployed, demo-ready.

- [ ] Test full user flow end-to-end (signup → verify → onboard → dashboard → reminder received)
- [ ] Fix all console errors and React warnings
- [ ] Test on mobile viewport (375px)
- [ ] Final design pass — check spacing, colors, alignment against STYLE_GUIDE.md
- [ ] Add loading states to all buttons (spinner while API calls are in flight)
- [ ] Add toast notifications for success/error states
- [ ] Configure Vite build for production
- [ ] Deploy to Vercel — confirm live URL works
- [ ] Test deployed app end-to-end (not localhost)

**Phase 4 Checkpoint → ready to demo**

---

## 📝 Update Log
| Session | Update |
|---------|--------|
| Hackathon Prep — May 2026 | All objectives created. Ready to build. |
| Phase 1 — May 2026 | Phase 1 complete. React+Vite scaffolded manually. Tailwind tokens, 4 routes, Supabase/Axios/TanStack all wired. Build passes. |
| Phase 2 — May 2026 | Phase 2 complete. Landing, Verify, Onboarding pages built. auth.js localStorage JWT utils. axiosClient updated. ProtectedRoute simplified. Build: 496 modules, 0 errors. |
| Phase 3 — May 2026 | Phase 3 complete. DashboardPage, StatCard, LogCard, SettingsDropdown built. lucide-react added. Build: 2213 modules, 0 errors. |
