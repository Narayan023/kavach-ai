"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Smartphone,
  Wifi,
  Battery,
  XCircle,
  PhoneCall,
  PhoneOff,
  Lock,
  HardDrive,
  Bug,
  PhoneForwarded,
  Globe,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";
import type { ScanResult } from "@/types/scan";

interface PhoneSimulatorProps {
  currentResult: ScanResult | null;
  activeTab: string;
  isBugDispatched?: boolean;
  dispatchedBugCount?: number;
}

export function PhoneSimulator({
  currentResult,
  activeTab,
  isBugDispatched = false,
  dispatchedBugCount = 0,
}: PhoneSimulatorProps) {
  const isMmiHijack =
    currentResult?.type === "sms" &&
    ((currentResult as any).is_mmi_hijack ||
      /\*(?:401|21|61|62|67)\*[0-9+*#]+/.test((currentResult as any).message_text || "") ||
      currentResult.detected_triggers?.some((t) => t.toLowerCase().includes("mmi")));

  const isHarmful =
    currentResult &&
    (currentResult.threatLevel === "blocked" ||
      currentResult.threatLevel === "malicious" ||
      currentResult.riskScore >= 70);

  const isWarning =
    currentResult &&
    !isHarmful &&
    (currentResult.threatLevel === "warning" ||
      currentResult.threatLevel === "suspicious" ||
      currentResult.riskScore >= 35);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Phone Header Label */}
      <div className="flex items-center gap-2 mb-3.5">
        <Smartphone className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
        <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider">
          Live Phone Screen Simulator
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#EEF2FF] dark:bg-[#4F46E5]/20 border border-indigo-200 dark:border-indigo-500/30 text-[#4F46E5] dark:text-indigo-300">
          Android 14
        </span>
      </div>

      {/* 312px Phone Frame — Sleek Graphite Device Bezel */}
      <div className="relative w-[312px] h-[600px] rounded-[42px] bg-[#111827] border-[6px] border-slate-700/90 dark:border-slate-600/80 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.35)] flex flex-col overflow-hidden select-none">
        <div className="absolute inset-0 rounded-[36px] pointer-events-none border border-white/10" />

        {/* Top Speaker Grill & Camera Punch-hole */}
        <div className="relative z-30 pt-3 pb-1 flex flex-col items-center bg-[#0F172A]/90 backdrop-blur-md">
          <div className="w-12 h-1 rounded-full bg-slate-700 mb-1.5" />
          <div className="w-3.5 h-3.5 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-900/80" />
          </div>
        </div>

        {/* Android Status Bar */}
        <div className="px-6 py-1 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-[#0F172A]/90 z-20">
          <span>12:45</span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-indigo-400 font-bold">5G</span>
            <Wifi className="w-3 h-3 text-slate-400" />
            <div className="flex items-center gap-1">
              <span className="text-[10px]">98%</span>
              <Battery className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Phone Screen Canvas */}
        <div className="flex-1 relative overflow-y-auto px-4 py-3 text-slate-100 flex flex-col justify-between scrollbar-none">
          <AnimatePresence mode="wait">
            {/* 0. MMI Hijack (*401*) & Golden Hour 1930 Screen */}
            {isMmiHijack && currentResult?.type === "sms" ? (
              <motion.div
                key="mmi-screen"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="space-y-3"
              >
                <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-300">
                      Dialer • USSD Intercept
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      MMI BLOCKED
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-amber-300 tracking-wider text-center py-2 px-2 bg-slate-950/70 rounded-xl border border-amber-500/30 break-all">
                    {(currentResult as any).message_text?.match(/\*\d+\*[0-9+*#]+/)?.[0] ||
                      "*401*9820112233#"}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-950/70 border border-rose-500/60 space-y-2">
                  <div className="flex items-center gap-2">
                    <PhoneForwarded className="w-5 h-5 text-rose-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-rose-300">
                        CALL FORWARDING HIJACK
                      </div>
                      <div className="text-[10px] text-rose-200/80">
                        Blocks OTP Voice Call Interception
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-200 leading-relaxed">
                    Dialing call-forwarding USSD codes silently forwards all banking calls &amp; OTPs to an attacker&apos;s number.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 space-y-2">
                  <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                    Golden Hour Recovery (1930)
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/60 border border-emerald-500/30 text-[11px] font-mono text-emerald-200 flex justify-between">
                    <span>Cancel Forwarding:</span>
                    <span className="font-bold">##002#</span>
                  </div>
                  <div className="w-full py-2 rounded-xl bg-rose-600 text-white font-bold text-[11px] text-center">
                    CALL 1930 CYBER HELPLINE
                  </div>
                </div>
              </motion.div>
            ) : currentResult?.type === "sms" ? (
              /* 1. SMS / WhatsApp / Safe USSD Intercept */
              <motion.div
                key="sms-screen"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="space-y-3"
              >
                <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-300">
                      Messages • Now
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        isHarmful
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                          : isWarning
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      }`}
                    >
                      {isHarmful ? "INTERCEPTED" : isWarning ? "CAUTION" : "VERIFIED"}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white mb-1 truncate">
                    {currentResult.sender_id}
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-4 leading-relaxed">
                    &ldquo;{(currentResult as any).message_text || currentResult.phone_alert_message}&rdquo;
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    isHarmful
                      ? "bg-rose-950/60 border-rose-500/50"
                      : isWarning
                      ? "bg-amber-950/50 border-amber-500/50"
                      : "bg-emerald-950/50 border-emerald-500/50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {isHarmful ? (
                      <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          isHarmful
                            ? "text-rose-300"
                            : isWarning
                            ? "text-amber-300"
                            : "text-emerald-300"
                        }`}
                      >
                        {isHarmful
                          ? "HARMFUL SMS BLOCKED"
                          : isWarning
                          ? "SUSPICIOUS MESSAGE"
                          : "MESSAGE VERIFIED SAFE"}
                      </div>
                      <div className="text-[10px] text-slate-300/80">
                        {isHarmful
                          ? "Phishing & Bot Signature Detected"
                          : isWarning
                          ? "Verify sender before taking action"
                          : "No smishing or malicious links found"}
                      </div>
                    </div>
                  </div>

                  <div className="mb-2.5">
                    <div className="flex justify-between text-[10px] font-mono mb-1">
                      <span className="text-slate-400">Risk Score</span>
                      <span
                        className={`font-bold ${
                          isHarmful
                            ? "text-rose-300"
                            : isWarning
                            ? "text-amber-300"
                            : "text-emerald-300"
                        }`}
                      >
                        {currentResult.riskScore}/100
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${
                          isHarmful
                            ? "bg-gradient-to-r from-amber-500 to-rose-500"
                            : isWarning
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                        style={{ width: `${currentResult.riskScore}%` }}
                      />
                    </div>
                  </div>

                  {currentResult.xai_breakdown && currentResult.xai_breakdown.length > 0 && (
                    <div className="space-y-1.5 text-[10px] bg-slate-950/60 p-2 rounded-lg border border-white/10 font-mono">
                      <div className="text-slate-400 font-bold mb-1">XAI ATTRIBUTION:</div>
                      {currentResult.xai_breakdown.slice(0, 3).map((factor, i) => (
                        <div key={i} className="flex justify-between items-center text-slate-300">
                          <span className="truncate pr-1">• {factor.name}</span>
                          <span className="text-rose-400 font-bold shrink-0">
                            +{factor.impact}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : currentResult?.type === "upi" ? (
              /* 2. UPI Payment Intent Screen (Dynamic Safe vs Reverse-UPI Fraud) */
              <motion.div
                key="upi-screen"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="text-center py-1.5 border-b border-slate-800">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                    UPI Payment Intent
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-center">
                  <div className="text-[10px] text-slate-400 uppercase">Paying To</div>
                  <div className="text-sm font-bold text-white mt-0.5 truncate">
                    {currentResult.payee_name || "Merchant"}
                  </div>
                  <div className="text-[10px] font-mono text-indigo-400 mt-0.5 truncate">
                    {currentResult.payee_address}
                  </div>

                  <div className="my-3 py-2 border-y border-slate-700">
                    <div className="text-[10px] text-slate-400 uppercase">Amount</div>
                    <div
                      className={`text-2xl font-black font-mono ${
                        isHarmful
                          ? "text-rose-400"
                          : isWarning
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {currentResult.amount || "User Entered"}
                    </div>
                  </div>

                  {isHarmful || isWarning ? (
                    <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-500 text-left">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                        <span className="text-xs font-bold text-rose-300">
                          PIN INPUT DISABLED BY PHISHGUARD
                        </span>
                      </div>
                      <p className="text-[10px] text-rose-200 leading-tight font-medium">
                        REVERSE-UPI FRAUD: Scammer is attempting to DEBIT your account under the guise of a refund/cashback.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-xs font-bold text-emerald-300">
                          VERIFIED UPI INTENT
                        </span>
                      </div>
                      <p className="text-[10px] text-emerald-100 leading-tight">
                        No deceptive refund or reverse-payment lures detected. Confirm payee before paying.
                      </p>
                    </div>
                  )}
                </div>

                {(isHarmful || isWarning) && (
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-[10px] text-amber-300 font-bold text-center leading-tight">
                    YOU NEVER NEED TO ENTER A UPI PIN TO RECEIVE MONEY
                  </div>
                )}
              </motion.div>
            ) : currentResult?.type === "apk" ? (
              /* 3. Android Package Installer Screen (Dynamic Safe vs Trojan) */
              <motion.div
                key="apk-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-center">
                  <div
                    className={`w-12 h-12 mx-auto rounded-2xl border flex items-center justify-center mb-2 ${
                      isHarmful
                        ? "bg-rose-500/15 border-rose-500/30"
                        : isWarning
                        ? "bg-amber-500/15 border-amber-500/30"
                        : "bg-emerald-500/15 border-emerald-500/30"
                    }`}
                  >
                    {isHarmful ? (
                      <XCircle className="w-7 h-7 text-rose-400" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-7 h-7 text-amber-400" />
                    ) : (
                      <ShieldCheck className="w-7 h-7 text-emerald-400" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {currentResult.file_name}
                  </div>
                  <div
                    className={`text-[10px] font-mono mt-0.5 ${
                      isHarmful
                        ? "text-rose-400"
                        : isWarning
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {isHarmful
                      ? "Package Installer Blocked"
                      : isWarning
                      ? "Elevated Permissions Flagged"
                      : "Permissions Verified Safe"}
                  </div>
                </div>

                {isHarmful || isWarning ? (
                  <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/60 space-y-2">
                    <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {isHarmful ? "Banking Trojan & Spyware Detected" : "High-Risk Permissions"}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-300 leading-tight space-y-1">
                      {currentResult.steal_capabilities?.slice(0, 2).map((steal, idx) => (
                        <p key={idx} className="flex items-start gap-1">
                          <span className="text-rose-400">•</span>
                          <span>{steal}</span>
                        </p>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-rose-500/20">
                      <div className="w-full py-2 rounded-xl bg-rose-600 text-white font-bold text-[11px] text-center">
                        Block &amp; Uninstall APK
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Clean Package Signature</span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-tight">
                      No lethal OTP-stealing or accessibility overlay combinations detected.
                    </p>
                  </div>
                )}
              </motion.div>
            ) : currentResult?.type === "call" ? (
              /* 4. Active Call Guard Screen (Dynamic Safe vs Vishing) */
              <motion.div
                key="call-screen"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 text-center"
              >
                <div className="pt-3">
                  <div
                    className={`w-16 h-16 mx-auto rounded-full border-2 flex items-center justify-center mb-3 ${
                      isHarmful || isWarning
                        ? "bg-rose-500/20 border-rose-500 animate-pulse"
                        : "bg-emerald-500/20 border-emerald-500"
                    }`}
                  >
                    <PhoneCall
                      className={`w-7 h-7 ${
                        isHarmful || isWarning ? "text-rose-400" : "text-emerald-400"
                      }`}
                    />
                  </div>
                  <div className="text-sm font-bold text-white px-2 break-words">
                    {(currentResult as any).caller_claimed_id || "Unknown Caller"}
                  </div>
                  <div
                    className={`text-[11px] font-mono mt-1 ${
                      isHarmful || isWarning ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    Call In Progress • 01:24
                  </div>
                </div>

                {isHarmful || isWarning ? (
                  <>
                    <div className="p-3 rounded-2xl bg-rose-950/85 border-2 border-rose-500 text-left space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-black text-rose-300 uppercase tracking-wide">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          {currentResult.scam_category === "DIGITAL_ARREST"
                            ? "FAKE DIGITAL ARREST DETECTED"
                            : "VISHING COERCION DETECTED"}
                        </span>
                      </div>
                      <p className="text-[10px] text-rose-100 leading-tight font-medium">
                        {currentResult.emergency_banner ||
                          "Indian Police/CBI NEVER conduct arrests or demand money over Skype or WhatsApp video calls."}
                      </p>
                    </div>

                    <div className="w-full py-2.5 rounded-2xl bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2">
                      <PhoneOff className="w-4 h-4" />
                      <span>HANG UP IMMEDIATELY (DIAL 1930)</span>
                    </div>
                  </>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 text-left space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>NO COERCION DETECTED</span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-tight">
                      Call transcript shows no digital arrest, remote-access, or OTP harvesting patterns.
                    </p>
                  </div>
                )}
              </motion.div>
            ) : currentResult?.type === "url" ? (
              /* 5. URL Guard Overlay */
              <motion.div
                key="url-screen"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300 mb-1.5">
                    <Globe className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Chrome Mobile • URL Shield</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 text-[10px] font-mono text-slate-300 truncate border border-slate-800">
                    {currentResult.url}
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isHarmful
                      ? "bg-rose-950/65 border-rose-500/60"
                      : isWarning
                      ? "bg-amber-950/55 border-amber-500/60"
                      : "bg-emerald-950/55 border-emerald-500/60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isHarmful ? (
                      <ShieldAlert className="w-5 h-5 text-rose-400" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                    ) : (
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    )}
                    <span
                      className={`text-xs font-bold ${
                        isHarmful
                          ? "text-rose-300"
                          : isWarning
                          ? "text-amber-300"
                          : "text-emerald-300"
                      }`}
                    >
                      {isHarmful
                        ? "CONNECTION BLOCKED"
                        : isWarning
                        ? "SUSPICIOUS LINK"
                        : "VERIFIED SAFE LINK"}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-200">
                    Risk Score: {currentResult.riskScore}/100
                  </div>
                </div>
              </motion.div>
            ) : currentResult?.type === "image" ? (
              /* 6. Image Deepfake Guard Overlay */
              <motion.div
                key="image-screen"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="p-3 rounded-2xl bg-slate-800/90 border border-slate-700">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300 mb-1">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Media Authenticity Guard</span>
                  </div>
                  <div className="text-xs font-mono text-white truncate">
                    {currentResult.fileName}
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isHarmful
                      ? "bg-rose-950/65 border-rose-500/60"
                      : "bg-emerald-950/55 border-emerald-500/60"
                  }`}
                >
                  <div className="text-xs font-bold text-white">
                    {isHarmful ? "Deepfake / Synthetic Alert" : "Media Verified Authentic"}
                  </div>
                  <div className="text-[10px] font-mono text-slate-300 space-y-1">
                    <div>
                      AI Probability: {Math.round((currentResult.details?.aiGeneratedScore ?? 0) * 100)}%
                    </div>
                    <div>
                      Deepfake Score: {Math.round((currentResult.details?.deepfakeScore ?? 0) * 100)}%
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : currentResult?.type === "guardian" || activeTab === "guardian" ? (
              /* 7. PWA Auto-Guardian & Bug Reporter Screen */
              <motion.div
                key="guardian-screen"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="p-3 rounded-2xl bg-slate-800/90 border border-indigo-500/50">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-md bg-indigo-500/20 flex items-center justify-center">
                        <ShieldAlert className="w-2.5 h-2.5 text-indigo-400" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-300">
                        PhishGuard OS Guardian • Now
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      SWEEP
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white mb-0.5">
                    Scheduled Phone Sweep
                  </div>
                  <p className="text-[11px] text-amber-300/90 leading-snug">
                    {(currentResult as any)?.phone_notification_body ||
                      "148 MB Junk Found + 2 App Bugs Detected in QuickPay Wallet"}
                  </p>
                </div>

                {(isBugDispatched || dispatchedBugCount > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-[11px] font-bold text-emerald-300">
                        Bug Report Dispatched
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/20 px-1.5 py-0.5 rounded">
                      ACK
                    </span>
                  </motion.div>
                )}

                <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-[10px] font-black text-indigo-300">
                        QP
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">QuickPay Wallet</div>
                        <div className="text-[9px] font-mono text-slate-400">com.quickpay.wallet</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-rose-400">42/100</span>
                      <div className="text-[8px] font-mono text-rose-400">VULNERABLE</div>
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-rose-950/45 border border-rose-500/40 text-[10px] space-y-1">
                    <div className="text-rose-300 font-bold flex items-center gap-1">
                      <Bug className="w-3 h-3 text-rose-400" />
                      <span>2 High-Risk Vulnerabilities</span>
                    </div>
                    <div className="text-slate-300 text-[9px] leading-tight">
                      • CWE-319: Cleartext HTTP API Traffic
                      <br />• CWE-926: Exported Payment Activity
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <HardDrive className="w-3 h-3 text-amber-400" />
                      <span>Junk: 148.5 MB</span>
                    </span>
                    <span className="text-emerald-400 font-bold">PWA Runtime</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* 8. Standby / Default Phone Home Screen */
              <motion.div
                key="standby-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col justify-between py-6 text-center"
              >
                <div className="space-y-4">
                  <div>
                    <div className="text-4xl font-light text-slate-100 font-mono tracking-tight">
                      12:45
                    </div>
                    <div className="text-xs text-slate-400 mt-1 font-medium">
                      PhishGuard Mobile Protection
                    </div>
                  </div>

                  <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-2.5">
                      <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      PhishGuard OS Shield Active
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      On-device SMS gate, UPI intent firewall, APK permission guard, and vishing defense are standing by.
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 font-mono">
                  Run any scan or interception test to preview live device protection.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Android Navigation Bar */}
          <div className="pt-2 pb-1 flex justify-center">
            <div className="w-28 h-1 rounded-full bg-slate-700" />
          </div>
        </div>
      </div>
    </div>
  );
}
