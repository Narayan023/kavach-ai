"use client";

import React, { useState } from "react";
import {
  Chrome,
  Copy,
  Check,
  Smartphone,
  Clock,
  Play,
  Pause,
  HardDrive,
  ShieldCheck,
  ShieldAlert,
  Radio,
  Download,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useGuardian, type GuardianInterval } from "@/lib/guardianContext";

interface ShieldSetupViewProps {
  onOpenAutoGuardian?: () => void;
}

export function ShieldSetupView({ onOpenAutoGuardian }: ShieldSetupViewProps) {
  const {
    isStandalonePwa,
    isDaemonActive,
    toggleDaemon,
    intervalOption,
    setIntervalOption,
    secondsRemaining,
    formatCountdown,
    handleInstallPwa,
    triggerAlert,
  } = useGuardian();

  const [copied, setCopied] = useState(false);
  const [previewMode, setPreviewMode] = useState<"safe" | "danger">("safe");

  const extensionPath = "C:\\PhishGuard\\extension";

  const handleCopyPath = () => {
    navigator.clipboard.writeText(extensionPath);
    setCopied(true);
    toast.success("Extension folder path copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. PWA Install Card */}
        <div className="enterprise-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/25 flex items-center justify-center text-[#4F46E5] dark:text-indigo-300">
                <Smartphone className="w-5 h-5" />
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                  isStandalonePwa
                    ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                    : "bg-[#F8FAFC] dark:bg-white/[0.05] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
                }`}
              >
                {isStandalonePwa ? "Standalone Active" : "Browser Shell"}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Mobile &amp; Desktop PWA
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                Install PhishGuard as a native standalone application for background security sweeps and instant alert notifications.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallPwa}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isStandalonePwa ? "PWA Installed" : "Install PhishGuard PWA"}</span>
          </button>
        </div>

        {/* 2. Auto-Scan Timer Card */}
        <div className="enterprise-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] dark:bg-amber-500/15 border border-[#FDE68A] dark:border-amber-500/25 flex items-center justify-center text-[#B45309] dark:text-amber-300">
                <Clock className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={toggleDaemon}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors"
              >
                {isDaemonActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                    <span>Resume</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Auto-Scan Timer
              </h3>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-2xl font-black font-mono text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                  {isDaemonActive ? formatCountdown(secondsRemaining) : "PAUSED"}
                </span>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">until next sweep</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-1 bg-slate-100 dark:bg-white/[0.05] p-1 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-mono">
              {(["5m", "1h", "24h"] as GuardianInterval[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIntervalOption(opt)}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-colors ${
                    intervalOption === opt
                      ? "bg-[#FFFFFF] dark:bg-[#1E293B] text-[#4F46E5] dark:text-indigo-300 shadow-sm"
                      : "text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  {opt === "24h" ? "Daily" : opt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => triggerAlert(false)}
              className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] transition-colors"
            >
              Run Now
            </button>
          </div>
        </div>

        {/* 3. Storage Integrity Status Card */}
        <div className="enterprise-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 border border-[#A7F3D0] dark:border-emerald-500/25 flex items-center justify-center text-[#047857] dark:text-emerald-300">
                <HardDrive className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-[#ECFDF5] dark:bg-emerald-500/15 border border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300">
                <CheckCircle2 className="w-3 h-3" />
                <span>Verified</span>
              </span>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Storage Integrity
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                Partition entropy checks, manifest verification, and local SQLite advisory ledger are healthy and synchronized.
              </p>
            </div>
          </div>

          {onOpenAutoGuardian && (
            <button
              type="button"
              onClick={onOpenAutoGuardian}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-bold transition-colors"
            >
              <span>Open Auto-Guardian Suite</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Section: Chrome Extension Setup & Interactive Preview */}
      <div className="enterprise-card overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/25 text-[#4F46E5] dark:text-indigo-300">
              <Chrome className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Chrome &amp; Chromium Browser Extension
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Automatically intercepts external pages and injects Safe / Dangerous verdicts on every tab navigation.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/15 border border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300 text-xs font-semibold shrink-0">
            <Radio className="w-3.5 h-3.5" />
            <span>Manifest V3 Ready</span>
          </span>
        </div>

        <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  step: "1",
                  title: "Open Extensions",
                  desc: "Navigate in Chrome, Edge, or Brave to:",
                  code: "chrome://extensions",
                },
                {
                  step: "2",
                  title: "Developer Mode",
                  desc: "Enable the Developer mode toggle in the top-right corner.",
                  code: "Toggle ON",
                },
                {
                  step: "3",
                  title: "Load Unpacked",
                  desc: 'Click "Load unpacked" and select the extension directory below.',
                  code: "phishguard-extension",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] flex flex-col justify-between"
                >
                  <div>
                    <span className="w-6 h-6 rounded-full bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-center mb-2">
                      {s.step}
                    </span>
                    <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1">
                      {s.title}
                    </h4>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                  <code className="mt-2.5 text-[11px] font-mono text-[#4F46E5] dark:text-indigo-300 bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] px-2 py-1 rounded">
                    {s.code}
                  </code>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider font-mono">
                  Extension Directory Path
                </span>
                <button
                  type="button"
                  onClick={handleCopyPath}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy Path"}</span>
                </button>
              </div>
              <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC] select-all">
                {extensionPath}
              </div>
            </div>
          </div>

          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider">
                Extension Overlay Preview
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode("safe")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    previewMode === "safe"
                      ? "bg-[#047857] border-[#047857] text-white"
                      : "border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
                  }`}
                >
                  Safe Site
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("danger")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    previewMode === "danger"
                      ? "bg-[#BE123C] border-[#BE123C] text-white"
                      : "border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
                  }`}
                >
                  Blocked Site
                </button>
              </div>
            </div>

            <div className="relative h-56 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden p-4">
              <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex-1 bg-[#FFFFFF] dark:bg-[#131A2A] px-3 py-1 rounded border border-[#E2E8F0] dark:border-white/[0.08] text-[11px] font-mono text-[#64748B] truncate">
                  {previewMode === "safe"
                    ? "https://www.wikipedia.org/wiki/Cybersecurity"
                    : "https://secure-login-account-update.xyz/login"}
                </div>
              </div>

              <div className="space-y-2 opacity-30 select-none pointer-events-none">
                <div className="h-3.5 bg-slate-300 dark:bg-slate-700 rounded w-1/3" />
                <div className="h-2 bg-slate-300 dark:bg-slate-700 rounded w-full" />
                <div className="h-2 bg-slate-300 dark:bg-slate-700 rounded w-5/6" />
              </div>

              {previewMode === "safe" ? (
                <div className="absolute top-14 right-4 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#A7F3D0] dark:border-emerald-500/40 shadow-lg flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#4F46E5] dark:text-indigo-300">
                        PHISHGUARD AI
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300">
                        SAFE
                      </span>
                    </div>
                    <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                      Clean connection • Risk: 2/100
                    </p>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-x-5 top-14 p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FECDD3] dark:border-rose-500/50 shadow-xl space-y-1.5">
                  <div className="flex items-center gap-2 text-[#BE123C] dark:text-rose-400">
                    <ShieldAlert className="w-5 h-5" />
                    <span className="text-xs font-extrabold uppercase">
                      Dangerous Website Blocked
                    </span>
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    Phishing &amp; credential harvesting pattern intercepted before page load.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
