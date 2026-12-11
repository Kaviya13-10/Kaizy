"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/stores/AuthStore";
import {
  Home,
  AlertTriangle,
  Briefcase,
  Search,
  MessageSquare,
  Bell,
  Settings,
  Wallet,
  Trophy,
  HardHat,
  LogOut,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  Icon: LucideIcon;
  label: string;
  href: string;
  isCta?: boolean;
}

const hirerLinks: NavItem[] = [
  { Icon: Home, label: "Home", href: "/dashboard/hirer" },
  { Icon: AlertTriangle, label: "SOS Dispatch", href: "/hirer/sos", isCta: true },
  { Icon: Briefcase, label: "My Jobs", href: "/hirer/my-jobs" },
  { Icon: Search, label: "Browse", href: "/hirer/browse" },
  { Icon: MessageSquare, label: "Chat", href: "/chat" },
  { Icon: Bell, label: "Notifications", href: "/notifications" },
  { Icon: Settings, label: "Settings", href: "/settings" },
];

const workerLinks: NavItem[] = [
  { Icon: Home, label: "Dashboard", href: "/dashboard/worker" },
  { Icon: Briefcase, label: "My Jobs", href: "/worker/my-jobs" },
  { Icon: Wallet, label: "Earnings", href: "/earnings" },
  { Icon: MessageSquare, label: "Chat", href: "/chat" },
  { Icon: Trophy, label: "Leaderboard", href: "/leaderboard" },
  { Icon: Bell, label: "Notifications", href: "/notifications" },
  { Icon: Settings, label: "Settings", href: "/settings" },
];

const hideOnRoutes = [
  "/login", "/welcome", "/register", "/onboarding",
  "/emergency", "/active-job",
];

export default function DesktopSidebar() {
  const pathname = usePathname();
  const { userType, user, logout } = useAuth();

  if (hideOnRoutes.some(r => pathname === r || pathname.startsWith(r + "/"))) return null;

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    logout();
    window.location.href = "/login";
  };

  const links = userType === "worker" ? workerLinks : hirerLinks;

  return (
    <aside
      className="hidden lg:flex flex-col w-[240px] shrink-0 sticky top-0 h-screen z-40 overflow-y-auto"
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border-1)" }}
    >
      {/* Logo */}
      <div className="px-5 pt-7 pb-5">
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
            style={{ background: "var(--gradient-cta)", boxShadow: "var(--shadow-brand)" }}
          >
            <span className="text-white font-black text-base">K</span>
          </div>
          <div>
            <p className="text-[16px] font-black leading-tight" style={{ color: "var(--text-1)", fontFamily: "'Epilogue', sans-serif" }}>
              Kaizy
            </p>
            <p className="text-[10px] font-medium" style={{ color: "var(--text-3)" }}>
              India&apos;s Workforce OS
            </p>
          </div>
        </Link>
      </div>

      <div style={{ height: 1, background: "var(--border-1)", margin: "0 16px 8px" }} />

      {/* Nav */}
      <nav className="flex-1 py-2 px-3 flex flex-col gap-0.5">
        {links.map(item => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const { Icon } = item;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-[14px] transition-all active:scale-[0.97] group"
              style={{
                background: item.isCta
                  ? "var(--danger)"
                  : isActive
                    ? "var(--brand-tint)"
                    : "transparent",
                color: item.isCta ? "#FFFFFF" : isActive ? "var(--brand)" : "var(--text-2)",
                boxShadow: item.isCta ? "0 8px 24px -4px rgba(255,51,51,0.3)" : "none",
                marginBottom: item.isCta ? 8 : 0,
                marginTop: item.isCta ? 4 : 0,
              }}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.2 : 1.8}
                fill={isActive && !item.isCta ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="text-[13px] font-semibold">{item.label}</span>
              {isActive && !item.isCta && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--brand)" }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role badge */}
      <div className="px-4 py-3">
        <div
          className="rounded-[14px] px-3 py-2.5 flex items-center gap-2"
          style={{ background: "var(--brand-tint)", border: "1px solid var(--border-2)" }}
        >
          {userType === "worker" ? (
            <HardHat size={20} strokeWidth={1.8} style={{ color: "var(--brand)" }} aria-hidden="true" />
          ) : (
            <Home size={20} strokeWidth={1.8} style={{ color: "var(--brand)" }} aria-hidden="true" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-black capitalize" style={{ color: "var(--brand)" }}>
              {userType === "worker" ? "Worker" : "Home Owner"}
            </p>
            <p className="text-[10px] truncate" style={{ color: "var(--text-3)" }}>
              {user?.name || "Set up your profile"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 active:scale-95"
            style={{ background: "var(--danger-tint)", color: "var(--danger)" }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Stats footer */}
      <div
        className="px-4 pb-6 pt-3"
        style={{ borderTop: "1px solid var(--border-1)" }}
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { v: "50K+", l: "Jobs" },
            { v: "4.8★", l: "Rating" },
            { v: "15m", l: "ETA" },
          ].map(s => (
            <div key={s.l}>
              <p
                className="text-[13px] font-black"
                style={{ color: "var(--text-1)", fontFamily: "'JetBrains Mono', monospace" }}
              >
                {s.v}
              </p>
              <p className="text-[10px] font-medium" style={{ color: "var(--text-3)" }}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
