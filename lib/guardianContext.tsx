"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { ShieldAlert } from "lucide-react";

export type GuardianInterval = "5m" | "1h" | "24h";

export interface AlertBannerState {
  title: string;
  body: string;
  timestamp: string;
}

interface GuardianContextType {
  isStandalonePwa: boolean;
  isDaemonActive: boolean;
  toggleDaemon: () => void;
  intervalOption: GuardianInterval;
  setIntervalOption: (val: GuardianInterval) => void;
  secondsRemaining: number;
  formatCountdown: (secs: number) => string;
  handleInstallPwa: () => Promise<void>;
  triggerAlert: (isAutomated?: boolean) => void;
  activeBanner: AlertBannerState | null;
  dismissBanner: () => void;
  onAlertSweepRef: React.MutableRefObject<(() => void) | null>;
  onOpenGuardianRef: React.MutableRefObject<(() => void) | null>;
}

const GuardianContext = createContext<GuardianContextType | undefined>(undefined);

export function GuardianProvider({ children }: { children: React.ReactNode }) {
  const [isStandalonePwa, setIsStandalonePwa] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isDaemonActive, setIsDaemonActive] = useState(true);
  const [intervalOption, setIntervalState] = useState<GuardianInterval>("5m");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(300);
  const [activeBanner, setActiveBanner] = useState<AlertBannerState | null>(null);

  const onAlertSweepRef = useRef<(() => void) | null>(null);
  const onOpenGuardianRef = useRef<(() => void) | null>(null);

  const playChime = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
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
  }, []);

  const triggerAlert = useCallback(
    (_isAutomated: boolean = false) => {
      playChime();

      const title = "PhishGuard Guardian Security Alert";
      const body =
        "Scheduled Health & Storage Sweep: 241.5 MB residual junk detected + 2 vulnerabilities found in QuickPay Wallet.";

      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          try {
            new Notification(title, {
              body,
              icon: "/favicon.ico",
              badge: "/favicon.ico",
            });
          } catch {
            // Fallback for browsers requiring SW notifications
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

      setActiveBanner({
        title,
        body,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      });

      toast(
        (t) => (
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-slate-900 dark:text-slate-100">Scheduled Sweep Complete</p>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 text-[11px] leading-snug">
                241.5 MB junk found • 2 app bugs detected in QuickPay Wallet.
              </p>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  onOpenGuardianRef.current?.();
                }}
                className="mt-1.5 px-2.5 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700 text-[10px] font-semibold transition-colors"
              >
                Open Guardian Hub →
              </button>
            </div>
          </div>
        ),
        {
          id: "guardian-reminder-toast",
          duration: 6000,
        }
      );

      onAlertSweepRef.current?.();
    },
    [playChime]
  );

  // Detect PWA standalone mode and install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;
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
  }, []);

  // Countdown timer daemon
  useEffect(() => {
    if (!isDaemonActive) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          triggerAlert(true);
          return intervalOption === "5m" ? 300 : intervalOption === "1h" ? 3600 : 86400;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isDaemonActive, intervalOption, triggerAlert]);

  const setIntervalOption = (val: GuardianInterval) => {
    setIntervalState(val);
    const secs = val === "5m" ? 300 : val === "1h" ? 3600 : 86400;
    setSecondsRemaining(secs);
    toast.success(
      `Auto-scan interval updated: ${
        val === "5m" ? "Every 5 minutes" : val === "1h" ? "Every 1 hour" : "Daily"
      }`
    );
  };

  const toggleDaemon = () => {
    setIsDaemonActive((prev) => {
      const next = !prev;
      toast(next ? "Auto-Guardian timer resumed" : "Auto-Guardian timer paused", {
        icon: next ? "▶️" : "⏸️",
      });
      return next;
    });
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsStandalonePwa(true);
      }
      setDeferredPrompt(null);
    } else {
      toast("To install PhishGuard on Android:\nTap browser menu (⋮) → 'Add to Home Screen'", {
        icon: "📱",
        duration: 5000,
      });
    }
  };

  const formatCountdown = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
        .toString()
        .padStart(2, "0")}`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const dismissBanner = () => setActiveBanner(null);

  return (
    <GuardianContext.Provider
      value={{
        isStandalonePwa,
        isDaemonActive,
        toggleDaemon,
        intervalOption,
        setIntervalOption,
        secondsRemaining,
        formatCountdown,
        handleInstallPwa,
        triggerAlert,
        activeBanner,
        dismissBanner,
        onAlertSweepRef,
        onOpenGuardianRef,
      }}
    >
      {children}
    </GuardianContext.Provider>
  );
}

export function useGuardian() {
  const ctx = useContext(GuardianContext);
  if (!ctx) {
    throw new Error("useGuardian must be used within a GuardianProvider");
  }
  return ctx;
}
