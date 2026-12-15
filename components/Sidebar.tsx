"use client";

import React from "react";
import {
  Shield,
  Radar,
  FlaskConical,
  Globe,
  Settings2,
  ShieldCheck,
  X,
  Activity,
} from "lucide-react";
import { useWebShield } from "@/lib/webShieldContext";
import { useGuardian } from "@/lib/guardianContext";

export type AppView = "scanner" | "lab" | "surfer" | "setup";

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const NAV_ITEMS: {
  id: AppView;
  label: string;
  subtitle: string;
  icon: typeof Radar;
}[] = [
  {
    id: "scanner",
    label: "Threat Scanner",
    subtitle: "URL, Media, SMS, UPI & APK",
    icon: Radar,
  },
  {
    id: "lab",
    label: "Scam Simulation Lab",
    subtitle: "5 Real-World Attack Suites",
    icon: FlaskConical,
  },
  {
    id: "surfer",
    label: "Live Web Surfer",
    subtitle: "Real-Time URL Interceptor",
    icon: Globe,
  },
  {
    id: "setup",
    label: "Shield & Extension Setup",
    subtitle: "Browser Hook, PWA & Timer",
    icon: Settings2,
  },
];

export function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { isShieldActive } = useWebShield();
  const { isDaemonActive, secondsRemaining, formatCountdown } = useGuardian();

  const content = (
    <div className="flex flex-col h-full bg-[#FFFFFF] dark:bg-[#131A2A] border-r border-[#E2E8F0] dark:border-white/[0.08] select-none">
      {/* Brand Lockup */}
      <div className="h-16 px-5 border-b border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#4F46E5] flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                PhishGuard
              </span>
              <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#EEF2FF] dark:bg-[#4F46E5]/20 text-[#4F46E5] dark:text-indigo-300">
                AI
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] leading-none mt-0.5">
              Mobile &amp; Web Defense
            </p>
          </div>
        </div>

        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
          Security Console
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                isActive
                  ? "bg-[#EEF2FF] dark:bg-[#4F46E5]/15 text-[#4F46E5] dark:text-indigo-300"
                  : "text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              {/* Subtle 3px Left Accent Indicator */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#4F46E5] dark:bg-indigo-400" />
              )}

              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  isActive
                    ? "bg-[#4F46E5] text-white"
                    : "bg-slate-100 dark:bg-white/[0.06] text-[#64748B] dark:text-[#94A3B8]"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold leading-tight truncate">{item.label}</div>
                <div
                  className={`text-[10px] leading-tight mt-0.5 truncate ${
                    isActive
                      ? "text-[#4F46E5]/80 dark:text-indigo-300/80"
                      : "text-[#64748B] dark:text-[#94A3B8]/80"
                  }`}
                >
                  {item.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Telemetry Card */}
      <div className="p-3.5 border-t border-[#E2E8F0] dark:border-white/[0.08] space-y-2.5 shrink-0">
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-[#047857] dark:text-emerald-400" />
              <span>Protection Status</span>
            </span>
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                isShieldActive
                  ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                  : "bg-[#FFFBEB] dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-500/30 text-[#B45309] dark:text-amber-300"
              }`}
            >
              {isShieldActive ? "ONLINE" : "PAUSED"}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-[#E2E8F0] dark:border-white/[0.08]">
            <span className="text-[#64748B] dark:text-[#94A3B8]">Next Auto-Scan</span>
            <span className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {isDaemonActive ? formatCountdown(secondsRemaining) : "PAUSED"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400 shrink-0" />
          <span className="truncate">PhishGuard Enterprise v3.0</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        {content}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
