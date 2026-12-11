"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/stores/AuthStore";
import { Home, AlertTriangle, Briefcase, Wallet, User, type LucideIcon } from "lucide-react";

// ============================================================
// MOBILE NAV — Stitch "Digital Artisan" Bottom Dock
// Uses 24px Lucide icons (outline default, filled when active)
// ============================================================

interface NavItem {
  Icon: LucideIcon;
  label: string;
  href: string;
  isCta?: boolean;
  isSos?: boolean;
}

const hirerNav: NavItem[] = [
  { Icon: Home, label: "Home", href: "/dashboard/hirer" },
  { Icon: AlertTriangle, label: "SOS", href: "/hirer/sos", isSos: true },
  { Icon: Briefcase, label: "My Jobs", href: "/hirer/my-jobs" },
  { Icon: User, label: "Profile", href: "/settings" },
];

const workerNav: NavItem[] = [
  { Icon: Home, label: "Home", href: "/dashboard/worker" },
  { Icon: Briefcase, label: "My Jobs", href: "/worker/my-jobs" },
  { Icon: Wallet, label: "Earnings", href: "/earnings" },
  { Icon: User, label: "Profile", href: "/settings" },
];

const hideOnRoutes = [
  "/login",
  "/welcome",
  "/register",
  "/onboarding",
  "/tracking",
  "/hirer/tracking",
  "/hirer/sos",
  "/hirer/book",
  "/hirer/review",
  "/chat",
  "/hirer/chat",
  "/worker/chat",
  "/booking",
  "/hirer/booking",
  "/active-job",
  "/worker/active-job",
  "/worker/job",
  "/worker/payment-received",
  "/worker/review-hirer",
  "/emergency",
  "/kaizypay",
  "/earnings/withdrawal-success",
  "/verify",
  "/delete-account",
];

export default function MobileNav() {
  const pathname = usePathname();
  const { userType } = useAuth();

  // Hide nav on specified sub-flows & active execution screens
  if (hideOnRoutes.some(p => pathname === p || pathname.startsWith(p + "/"))) return null;

  const navItems = userType === "worker" ? workerNav : hirerNav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-around lg:hidden"
         style={{
           background: "var(--bg-overlay)",
           backdropFilter: "blur(24px) saturate(1.8)",
           WebkitBackdropFilter: "blur(24px) saturate(1.8)",
           borderTop: "1px solid var(--border-1)",
           padding: "10px 4px 18px",
           paddingBottom: "max(18px, env(safe-area-inset-bottom))",
         }}>
      {navItems.map(item => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const { Icon } = item;
        return (
          <Link key={item.label} href={item.href}
                aria-label={item.label}
                className="flex flex-col items-center justify-center gap-[4px] px-4 py-1 min-w-[48px] min-h-[44px] active:scale-[0.97] transition-transform duration-[80ms] relative">
            {/* SOS button — raised danger-red circle, label always red */}
            {item.isSos ? (
              <>
                <div className="flex items-center justify-center rounded-full"
                     style={{
                       width: 44,
                       height: 44,
                       marginTop: -18,
                       background: "linear-gradient(135deg, #FF3333 0%, #CC1A1A 100%)",
                       boxShadow: "0 4px 16px rgba(255,51,51,0.38)",
                     }}>
                  <Icon size={22} strokeWidth={2.2} color="#FFFFFF" aria-hidden="true" />
                </div>
                <span className="text-[10px] font-extrabold"
                      style={{ color: "var(--danger)", letterSpacing: "0.3px", marginTop: -2 }}>
                  {item.label}
                </span>
              </>
            ) : item.isCta ? (
              <>
                <div className="flex items-center justify-center rounded-full"
                     style={{
                       width: 44,
                       height: 44,
                       marginTop: -18,
                       background: "var(--gradient-cta)",
                       boxShadow: "0 4px 16px rgba(255,107,0,0.35)",
                     }}>
                  <Icon size={22} strokeWidth={2.2} color="#FFFFFF" aria-hidden="true" />
                </div>
                <span className="text-[10px] font-bold"
                      style={{ color: "var(--brand)", letterSpacing: "0.3px", marginTop: -2 }}>
                  {item.label}
                </span>
              </>
            ) : (
              <>
                {/* Active indicator — saffron pill behind icon */}
                {isActive && (
                  <div className="absolute -top-0.5 w-10 h-8 rounded-xl"
                       style={{ background: "var(--brand-tint)", opacity: 0.7 }} />
                )}
                <Icon
                  size={24}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  fill={isActive ? "currentColor" : "none"}
                  className="relative z-10"
                  style={{ color: isActive ? "var(--brand)" : "var(--text-3)" }}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-bold relative z-10"
                      style={{
                        color: isActive ? "var(--brand)" : "var(--text-3)",
                        letterSpacing: "0.3px",
                      }}>
                  {item.label}
                </span>
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
