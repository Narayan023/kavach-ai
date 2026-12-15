"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Lock,
  RotateCw,
  Shield,
} from "lucide-react";
import { useWebShield } from "@/lib/webShieldContext";

const PRESET_SITES = [
  {
    name: "Google Safe",
    url: "https://google.com",
    icon: ShieldCheck,
    color:
      "text-[#047857] dark:text-emerald-300 border-[#A7F3D0] dark:border-emerald-500/25 bg-[#ECFDF5] dark:bg-emerald-500/12 hover:bg-emerald-100/70 dark:hover:bg-emerald-500/20",
  },
  {
    name: "GitHub Safe",
    url: "https://github.com",
    icon: ShieldCheck,
    color:
      "text-[#047857] dark:text-emerald-300 border-[#A7F3D0] dark:border-emerald-500/25 bg-[#ECFDF5] dark:bg-emerald-500/12 hover:bg-emerald-100/70 dark:hover:bg-emerald-500/20",
  },
  {
    name: "PayPal Phish",
    url: "https://paypal-security-verification-login.xyz",
    icon: ShieldAlert,
    color:
      "text-[#BE123C] dark:text-rose-300 border-[#FECDD3] dark:border-rose-500/25 bg-[#FFF1F2] dark:bg-rose-500/12 hover:bg-rose-100/70 dark:hover:bg-rose-500/20",
  },
  {
    name: "Malware Download",
    url: "https://malware-payload-installer.info/update.exe",
    icon: ShieldAlert,
    color:
      "text-[#BE123C] dark:text-rose-300 border-[#FECDD3] dark:border-rose-500/25 bg-[#FFF1F2] dark:bg-rose-500/12 hover:bg-rose-100/70 dark:hover:bg-rose-500/20",
  },
  {
    name: "Free Rewards",
    url: "https://bit.ly/free-crypto-bonus-login",
    icon: AlertTriangle,
    color:
      "text-[#B45309] dark:text-amber-300 border-[#FDE68A] dark:border-amber-500/25 bg-[#FFFBEB] dark:bg-amber-500/12 hover:bg-amber-100/70 dark:hover:bg-amber-500/20",
  },
];

export function LiveWebInterceptor() {
  const { inspectAndPopup, isChecking, isShieldActive, toggleShield, currentResult } =
    useWebShield();
  const [inputUrl, setInputUrl] = useState("");

  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    await inspectAndPopup(inputUrl);
  };

  const handlePresetClick = async (presetUrl: string) => {
    setInputUrl(presetUrl);
    await inspectAndPopup(presetUrl);
  };

  return (
    <div className="space-y-6">
      <div className="enterprise-card overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-1.5 rounded-lg bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/25 text-[#4F46E5] dark:text-indigo-300">
                <Globe className="w-4 h-4" />
              </div>
              <h2 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                Real-Time URL Interceptor &amp; Popup Shield
              </h2>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Navigate to any URL inside the simulated browser bar below to trigger PhishGuard&apos;s real-time Safe / Danger interception modal.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleShield}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors shrink-0 ${
              isShieldActive
                ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                : "bg-[#F8FAFC] dark:bg-white/[0.05] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isShieldActive ? "bg-[#047857] dark:bg-emerald-400 animate-pulse" : "bg-slate-400"
              }`}
            />
            <span>{isShieldActive ? "Web Shield: ON" : "Web Shield: OFF"}</span>
          </button>
        </div>

        {/* Realistic Mini Browser Window */}
        <div className="p-6 bg-[#F8FAFC] dark:bg-white/[0.02] space-y-5">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100/80 dark:bg-white/[0.04] border-b border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">
                PhishGuard Protected Browser Session
              </div>
              <RotateCw className="w-3.5 h-3.5 text-[#64748B]" />
            </div>

            <form onSubmit={handleTestSubmit} className="p-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <div className="relative flex-1 flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] focus-within:ring-2 focus-within:ring-[#4F46E5]/15 transition-all">
                  <div className="pl-3.5 pr-2 flex items-center text-[#64748B] gap-1.5 shrink-0">
                    <Lock className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
                    <span className="text-xs font-mono select-none hidden sm:inline">https://</span>
                  </div>
                  <input
                    type="text"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    placeholder="Enter any website URL (e.g. https://paypal-security-verification-login.xyz)..."
                    disabled={isChecking}
                    className="w-full bg-transparent py-2.5 pr-4 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 font-mono outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isChecking || !inputUrl.trim()}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm shrink-0"
                >
                  {isChecking ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Intercepting...</span>
                    </>
                  ) : (
                    <>
                      <span>Navigate &amp; Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-2.5">
              <Zap className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
              <span>1-Click Navigation Test Chips</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_SITES.map((site) => {
                const Icon = site.icon;
                return (
                  <button
                    key={site.name}
                    type="button"
                    onClick={() => handlePresetClick(site.url)}
                    disabled={isChecking}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${site.color}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{site.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {currentResult && currentResult.type === "url" && (
        <div className="enterprise-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                currentResult.threatLevel === "safe"
                  ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-400"
                  : "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#FECDD3] dark:border-rose-500/30 text-[#BE123C] dark:text-rose-400"
              }`}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Last Intercepted Navigation
              </div>
              <div className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8] truncate">
                {currentResult.url}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Risk: {currentResult.riskScore}/100
            </span>
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase border ${
                currentResult.threatLevel === "safe"
                  ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                  : currentResult.threatLevel === "suspicious" ||
                    currentResult.threatLevel === "warning"
                  ? "bg-[#FFFBEB] dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-500/30 text-[#B45309] dark:text-amber-300"
                  : "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#FECDD3] dark:border-rose-500/30 text-[#BE123C] dark:text-rose-300"
              }`}
            >
              {currentResult.threatLevel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
