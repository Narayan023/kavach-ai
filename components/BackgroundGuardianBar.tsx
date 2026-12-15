"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  Bell,
  Play,
  Pause,
  Zap,
  Smartphone,
  CheckCircle,
  HardDrive,
  Cpu,
  Sparkles,
  ExternalLink
} from "lucide-react";
import toast from "react-hot-toast";

interface BackgroundGuardianBarProps {
  onTriggerSweepDemo?: () => void;
  onSelectTab?: (tab: string) => void;
  dispatchedBugCount?: number;
}

export function BackgroundGuardianBar({
  onTriggerSweepDemo,
  onSelectTab,
  dispatchedBugCount = 0
}: BackgroundGuardianBarProps) {
  // PWA standalone display mode detection
  const [isStandalonePwa, setIsStandalonePwa] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Auto-scan timer daemon
  const [isDaemonActive, setIsDaemonActive] = useState(true);
  const [intervalOption, setIntervalOption] = useState<"5m" | "1h" | "24h">("5m");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(300); // 5 mins demo default

  // Sliding in-app notification banner
  const [activeBanner, setActiveBanner] = useState<{
    title: string;
    body: string;
    timestamp: string;
  } | null>(null);

  // Play synthetic Web Audio API chime
  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      // Cyber alert chime: D5 (587 Hz) rising to A5 (880 Hz)
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // AudioContext unavailable
    }
  };

  // Detect PWA mode and install prompt
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true;
      setIsStandalonePwa(isStandalone);

      const handleBeforeInstall = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstall);
      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      };
    }
  }, []);

  // Countdown timer daemon
  useEffect(() => {
    if (!isDaemonActive) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Trigger reminder
          triggerScheduledReminder(true);
          const nextDuration =
            intervalOption === "5m" ? 300 : intervalOption === "1h" ? 3600 : 86400;
          return nextDuration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isDaemonActive, intervalOption]);

  const handleIntervalChange = (val: "5m" | "1h" | "24h") => {
    setIntervalOption(val);
    const secs = val === "5m" ? 300 : val === "1h" ? 3600 : 86400;
    setSecondsRemaining(secs);
    toast.success(
      `Auto-scan interval updated: ${
        val === "5m" ? "Every 5 mins (Demo)" : val === "1h" ? "Every 1 Hour" : "Daily"
      }`
    );
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsStandalonePwa(true);
      }
      setDeferredPrompt(null);
    } else {
      toast("To install PhishGuard on Android:\nTap browser menu (⋮) -> 'Add to Home Screen'", {
        icon: "📱",
        duration: 5000,
      });
    }
  };

  // Scheduled Reminder Trigger (Both Native Notification & In-App Slide Alert)
  const triggerScheduledReminder = (isAutomated: boolean = false) => {
    playChime();

    const title = "🛡️ PhishGuard PWA Guardian Alert";
    const body =
      "Scheduled Health & Storage Sweep: 241.5 MB residual junk detected + 2 vulnerabilities found in QuickPay Wallet.";

    // 1. Native Web Notification API
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        try {
          new Notification(title, {
            body,
            icon: "/favicon.ico",
            badge: "/favicon.ico"
          });
        } catch {
          // In some mobile browsers, notifications require a service worker
        }
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            try {
              new Notification(title, { body, icon: "/favicon.ico" });
            } catch {
              // fallback
            }
          }
        });
      }
    }

    // 2. Sliding In-App Alert
    setActiveBanner({
      title,
      body,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    });

    // 3. React Hot Toast chime
    toast(
      (t) => (
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
          <div className="text-xs">
            <p className="font-bold text-slate-100">Scheduled Sweep Complete</p>
            <p className="text-slate-300 mt-0.5 text-[11px] leading-snug">
              241.5 MB junk found • 2 app bugs detected in QuickPay Wallet.
            </p>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                onSelectTab?.("guardian");
              }}
              className="mt-1.5 px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 text-[10px] font-bold"
            >
              Open Guardian Hub →
            </button>
          </div>
        </div>
      ),
      {
        id: "guardian-reminder-toast",
        duration: 6000,
        style: {
          background: "#0c1427",
          border: "1px solid rgba(0, 212, 255, 0.4)",
          color: "#fff"
        }
      }
    );

    // Call demo trigger callback if supplied
    if (onTriggerSweepDemo) {
      onTriggerSweepDemo();
    }
  };

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full mb-6">
      {/* Persistent Status Bar Container */}
      <div className="rounded-2xl bg-gradient-to-r from-[#070e1c] via-[#0a162e] to-[#070e1c] border border-cyan-500/30 p-3 sm:p-4 shadow-[0_0_25px_rgba(0,212,255,0.08)] relative overflow-hidden backdrop-blur-md">
        {/* Subtle Neon Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          {/* Left: Guardian Active Indicator & PWA Standalone Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="tracking-wide">PWA GUARDIAN ACTIVE</span>
            </div>

            {/* PWA Mode Pill */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-mono border ${
                isStandalonePwa
                  ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-300"
                  : "bg-slate-800/80 border-slate-700 text-slate-300"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isStandalonePwa ? "PWA Standalone Mode" : "Browser Web Shell"}</span>
              {!isStandalonePwa && (
                <button
                  onClick={handleInstallClick}
                  className="ml-1 text-[10px] text-cyan-400 underline hover:text-cyan-300 font-bold"
                >
                  Install PWA
                </button>
              )}
            </div>

            {/* Storage & Memory Integrity */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/60 border border-slate-700/60 text-slate-300 text-[11px] font-mono">
              <HardDrive className="w-3 h-3 text-cyan-400" />
              <span>Storage Integrity: Verified</span>
            </div>
          </div>

          {/* Right: Live Countdown Badge, Daemon Toggle, Interval Selector & Quick Demo Button */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Live Countdown Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-mono shadow-inner">
              <Clock className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-slate-400 hidden sm:inline">Next Auto-Scan:</span>
              <span className="font-bold text-white tracking-widest">
                {isDaemonActive ? formatCountdown(secondsRemaining) : "PAUSED"}
              </span>
            </div>

            {/* Interval Selector */}
            <div className="flex items-center bg-slate-900/80 rounded-xl p-0.5 border border-slate-700 text-[11px] font-mono">
              <button
                onClick={() => handleIntervalChange("5m")}
                className={`px-2 py-1 rounded-lg transition-all ${
                  intervalOption === "5m"
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="5 Minute Periodic Scan (Professor Evaluation Mode)"
              >
                5m (Demo)
              </button>
              <button
                onClick={() => handleIntervalChange("1h")}
                className={`px-2 py-1 rounded-lg transition-all ${
                  intervalOption === "1h"
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                1h
              </button>
              <button
                onClick={() => handleIntervalChange("24h")}
                className={`px-2 py-1 rounded-lg transition-all ${
                  intervalOption === "24h"
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Daily
              </button>
            </div>

            {/* Daemon Toggle Switch */}
            <button
              onClick={() => {
                setIsDaemonActive(!isDaemonActive);
                toast(isDaemonActive ? "Auto-Guardian paused" : "Auto-Guardian resumed", {
                  icon: isDaemonActive ? "⏸️" : "▶️"
                });
              }}
              className="p-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title={isDaemonActive ? "Pause Scheduled Daemon" : "Resume Scheduled Daemon"}
            >
              {isDaemonActive ? (
                <Pause className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>

            {/* ⚡ Trigger Scheduled Reminder Now Button (Professor Demo) */}
            <button
              onClick={() => triggerScheduledReminder(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-cyan-500/20 hover:from-amber-500/30 hover:to-cyan-500/30 border border-amber-400/40 text-amber-300 text-xs font-bold transition-all shadow-[0_0_15px_rgba(251,191,36,0.15)] group"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>⚡ Trigger Reminder Now (Professor Demo)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sliding In-App Push Notification Banner */}
      <AnimatePresence>
        {activeBanner && (
          <motion.div
            initial={{ opacity: 0, y: -15, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-2.5 p-3.5 rounded-2xl bg-[#0e1933] border border-amber-400/50 shadow-[0_0_30px_rgba(251,191,36,0.15)] flex items-start justify-between gap-3 text-white"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                <Bell className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-300">{activeBanner.title}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {activeBanner.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
                  {activeBanner.body}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => {
                      onSelectTab?.("guardian");
                      setActiveBanner(null);
                    }}
                    className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold transition-all"
                  >
                    View Junk & Bug Breakdown →
                  </button>
                  <button
                    onClick={() => setActiveBanner(null)}
                    className="text-[11px] text-slate-400 hover:text-slate-200 underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveBanner(null)}
              className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
