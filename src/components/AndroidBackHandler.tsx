"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

// ============================================================
// ANDROID BACK BUTTON HANDLER — Deterministic Screen Hierarchy
// Catches popstate events and routes to parent screen
// Prevents app exits, loops, or navigation crashes on Android
// ============================================================

const parentMap: Record<string, string> = {
  // Hirer & Booking Flows
  "/dashboard/hirer": "/",
  "/hirer/sos": "/",
  "/hirer/sos/searching": "/hirer/sos",
  "/emergency": "/",
  "/emergency/searching": "/hirer/sos",
  "/hirer/browse": "/",
  "/hirer/worker": "/hirer/browse",
  "/hirer/book": "/hirer/browse",
  "/hirer/booking/searching": "/dashboard/hirer",
  "/hirer/booking/matched": "/dashboard/hirer",
  "/hirer/booking/payment": "/dashboard/hirer",
  "/hirer/booking": "/hirer/my-jobs",
  "/hirer/tracking": "/dashboard/hirer",
  "/hirer/review": "/",
  "/hirer/my-jobs": "/",
  "/hirer/chat": "/hirer/my-jobs",
  "/tracking": "/hirer/my-jobs",
  "/chat": "/hirer/my-jobs",
  "/booking/payment-success": "/hirer/my-jobs",
  "/booking/review": "/hirer/my-jobs",
  "/booking": "/",
  "/my-bookings": "/",
  "/post-job": "/",
  "/search": "/",
  "/marketplace": "/",
  "/dispute": "/hirer/my-jobs",
  "/review": "/hirer/my-jobs",

  // Worker Flows
  "/dashboard/performance": "/dashboard/worker",
  "/worker/my-jobs": "/dashboard/worker",
  "/worker/job": "/dashboard/worker",
  "/worker/review-hirer": "/dashboard/worker",
  "/worker/payment-received": "/dashboard/worker",
  "/worker/active-job": "/dashboard/worker",
  "/worker/profile": "/dashboard/worker",
  "/worker": "/",
  "/active-job": "/dashboard/worker",
  "/earnings/withdrawal-success": "/earnings",
  "/earnings": "/dashboard/worker",
  "/kaizypay": "/earnings",
  "/commission": "/dashboard/worker",
  "/kaizy-score": "/dashboard/worker",
  "/kaizy-pro": "/dashboard/worker",
  "/kaizylearn": "/dashboard/worker",
  "/leaderboard": "/dashboard/worker",
  "/incentives": "/dashboard/worker",
  "/job-photos": "/dashboard/worker",
  "/contractor": "/dashboard/worker",
  "/schedule": "/dashboard/worker",

  // Onboarding & Registration
  "/login/otp": "/login",
  "/register/hirer": "/login",
  "/register/worker": "/login",
  "/onboarding/hirer/profile": "/login",
  "/onboarding/hirer/location": "/onboarding/hirer/profile",
  "/onboarding/hirer/ready": "/onboarding/hirer/location",
  "/onboarding/worker/selfie": "/login",
  "/onboarding/worker/trade": "/onboarding/worker/selfie",
  "/onboarding/worker/pricing": "/onboarding/worker/trade",
  "/onboarding/worker/verification": "/onboarding/worker/pricing",
  "/onboarding/worker/availability": "/onboarding/worker/verification",
  "/onboarding/worker/payment": "/onboarding/worker/availability",
  "/onboarding/bank": "/dashboard/worker",
  "/onboarding/specialization": "/dashboard/worker",
  "/onboarding/hirer": "/",
  "/onboarding/worker": "/",

  // Settings, Profile & Info
  "/notifications": "/",
  "/kaizybot": "/",
  "/settings/notifications": "/settings",
  "/settings": "/",
  "/profile": "/settings",
  "/referral": "/settings",
  "/rewards": "/settings",
  "/verify": "/settings",
  "/delete-account": "/settings",
  "/saved-addresses": "/settings",
  "/saved-workers": "/settings",
  "/help": "/settings",
  "/privacy": "/settings",
  "/terms": "/settings",
  "/refunds": "/settings",
  "/worker-agreement": "/settings",
  "/how-kaizy-earns": "/settings",
  "/pricing": "/settings",
};

export default function AndroidBackHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const currentPath = window.location.pathname;
      let parent = parentMap[currentPath];

      if (!parent) {
        const prefixMatch = Object.entries(parentMap).find(([prefix]) =>
          currentPath.startsWith(prefix + "/")
        );
        if (prefixMatch) {
          parent = prefixMatch[1];
        }
      }

      if (parent) {
        e.preventDefault();
        router.push(parent);
        return;
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [router, pathname]);

  return null;
}
