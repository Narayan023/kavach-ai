"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, LogIn, UserPlus, LogOut, Sun, Moon, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useWebShield } from "@/lib/webShieldContext";
import { useTheme } from "@/lib/themeContext";
import { ExtensionModal } from "./ExtensionModal";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { isShieldActive, toggleShield } = useWebShield();
  const { theme, toggleTheme } = useTheme();
  const [showExtensionModal, setShowExtensionModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#131A2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <span className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                PHISHGUARD
              </span>
              <span className="text-xs font-bold text-[#4F46E5] dark:text-indigo-300 ml-1 tracking-widest font-mono">
                AI
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleShield}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#A7F3D0] dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300 text-xs font-semibold"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isShieldActive ? "Shield Active" : "Shield Paused"}</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/[0.05]"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{user.name}</span>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg text-slate-500 hover:text-[#BE123C] hover:bg-[#FFF1F2] dark:hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <ExtensionModal isOpen={showExtensionModal} onClose={() => setShowExtensionModal(false)} />
    </>
  );
}
