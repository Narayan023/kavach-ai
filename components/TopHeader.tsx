"use client";

import React from "react";
import Link from "next/link";
import {
  BellRing,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useWebShield } from "@/lib/webShieldContext";
import { useTheme } from "@/lib/themeContext";
import { useGuardian } from "@/lib/guardianContext";
import { NAV_ITEMS, type AppView } from "./Sidebar";

interface TopHeaderProps {
  activeView: AppView;
  onOpenMobileMenu: () => void;
}

export function TopHeader({ activeView, onOpenMobileMenu }: TopHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isShieldActive, toggleShield } = useWebShield();
  const { theme, toggleTheme } = useTheme();
  const { triggerAlert } = useGuardian();

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#FFFFFF] dark:bg-[#131A2A] border-b border-[#E2E8F0] dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile menu button + Section title + Shield Active pill */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          aria-label="Open navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight truncate">
          {currentNav.label}
        </h1>

        <button
          type="button"
          onClick={toggleShield}
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
            isShieldActive
              ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
              : "bg-[#FFFBEB] dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-500/30 text-[#B45309] dark:text-amber-300"
          }`}
          title="Click to toggle Web Shield"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isShieldActive ? "bg-[#047857] dark:bg-emerald-400 animate-pulse" : "bg-[#B45309]"
            }`}
          />
          {isShieldActive ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5" />
          )}
          <span>{isShieldActive ? "Shield Active" : "Shield Paused"}</span>
        </button>
      </div>

      {/* Right: Trigger Alert + Theme Switch + Logged-in User Profile & Sign Out */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => triggerAlert(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold transition-colors"
          title="Trigger a scheduled security sweep alert"
        >
          <BellRing className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
          <span className="hidden xs:inline">Trigger Alert</span>
        </button>

        {/* Light / Dark Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          className="p-2 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-[#475569] dark:text-[#F8FAFC] transition-colors"
        >
          {theme === "light" ? (
            <Moon className="w-4 h-4 text-[#0F172A]" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>

        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08]">
              <div className="w-6 h-6 rounded-md bg-[#4F46E5] text-white flex items-center justify-center text-xs font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-none">
                  {user.name}
                </p>
                <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8] leading-none mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FECDD3] dark:border-rose-500/30 bg-[#FFF1F2] dark:bg-rose-500/12 text-[#BE123C] dark:text-rose-300 hover:bg-rose-100/80 dark:hover:bg-rose-500/20 text-xs font-bold transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
}
