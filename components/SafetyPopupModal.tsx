"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ExternalLink,
  Lock,
  Copy,
  Check,
  X,
  ChevronRight,
  ArrowLeft,
  FileWarning,
  Radio,
} from "lucide-react";
import type { ScanResult, ThreatLevel } from "@/types/scan";
import toast from "react-hot-toast";

interface SafetyPopupModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: ScanResult | null;
  targetUrl?: string;
  onViewFullReport?: () => void;
}

export function SafetyPopupModal({
  isOpen,
  onClose,
  result,
  targetUrl,
  onViewFullReport,
}: SafetyPopupModalProps) {
  const [copied, setCopied] = useState(false);
  const [showBypassWarning, setShowBypassWarning] = useState(false);

  if (!isOpen || !result) return null;

  const url =
    result.type === "url" ? result.url : targetUrl || "Target Resource Inspection";

  const threatLevel: ThreatLevel = result.threatLevel;
  const isSafe = threatLevel === "safe";
  const isMalicious = threatLevel === "malicious" || (threatLevel as string) === "blocked";

  const handleCopy = () => {
    if (url) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleProceed = () => {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      window.open(url, "_blank", "noopener,noreferrer");
      onClose();
    } else {
      toast.error("Invalid URL protocol.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          transition={{ type: "spring", damping: 26, stiffness: 360 }}
          className={`relative w-full max-w-xl rounded-2xl bg-[#FFFFFF] dark:bg-[#131A2A] border shadow-2xl overflow-hidden z-10 ${
            isSafe
              ? "border-[#A7F3D0] dark:border-emerald-500/35"
              : isMalicious
              ? "border-[#FECDD3] dark:border-rose-500/40"
              : "border-[#FDE68A] dark:border-amber-500/40"
          }`}
        >
          {/* Top Status Banner */}
          <div
            className={`px-6 py-3.5 flex items-center justify-between border-b ${
              isSafe
                ? "bg-[#ECFDF5] dark:bg-emerald-500/12 border-[#A7F3D0] dark:border-emerald-500/25 text-[#047857] dark:text-emerald-300"
                : isMalicious
                ? "bg-[#FFF1F2] dark:bg-rose-500/12 border-[#FECDD3] dark:border-rose-500/25 text-[#BE123C] dark:text-rose-300"
                : "bg-[#FFFBEB] dark:bg-amber-500/12 border-[#FDE68A] dark:border-amber-500/25 text-[#B45309] dark:text-amber-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isSafe ? "bg-[#047857]" : isMalicious ? "bg-[#BE123C]" : "bg-[#B45309]"
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider font-mono">
                {isSafe
                  ? "PhishGuard Live Web Shield • Verified Safe"
                  : isMalicious
                  ? "PhishGuard Security Alert • Danger Blocked"
                  : "PhishGuard Security Warning • Suspicious"}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-200/50 dark:hover:bg-white/[0.08] transition-colors"
              aria-label="Close popup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-center shrink-0 ${
                  isSafe
                    ? "bg-[#ECFDF5] dark:bg-emerald-500/15 border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-400"
                    : isMalicious
                    ? "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#FECDD3] dark:border-rose-500/30 text-[#BE123C] dark:text-rose-400"
                    : "bg-[#FFFBEB] dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-500/30 text-[#B45309] dark:text-amber-400"
                }`}
              >
                {isSafe ? (
                  <ShieldCheck className="w-10 h-10" strokeWidth={1.75} />
                ) : isMalicious ? (
                  <ShieldAlert className="w-10 h-10" strokeWidth={1.75} />
                ) : (
                  <AlertTriangle className="w-10 h-10" strokeWidth={1.75} />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className={`text-2xl font-extrabold tracking-tight ${
                      isSafe
                        ? "text-[#047857] dark:text-emerald-300"
                        : isMalicious
                        ? "text-[#BE123C] dark:text-rose-300"
                        : "text-[#B45309] dark:text-amber-300"
                    }`}
                  >
                    {isSafe
                      ? "Website is Safe"
                      : isMalicious
                      ? "Dangerous Website Blocked"
                      : "Suspicious Website"}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold border ${
                      isSafe
                        ? "bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300 border-[#A7F3D0] dark:border-emerald-500/30"
                        : isMalicious
                        ? "bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-300 border-[#FECDD3] dark:border-rose-500/30"
                        : "bg-[#FFFBEB] dark:bg-amber-500/15 text-[#B45309] dark:text-amber-300 border-[#FDE68A] dark:border-amber-500/30"
                    }`}
                  >
                    Risk: {result.riskScore}/100
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                  {isSafe
                    ? "No phishing, malware, or deceptive domain signatures were detected."
                    : isMalicious
                    ? "Navigation blocked. This destination poses a high risk of credential theft or malware."
                    : "Caution advised. Anomalous domain or redirect patterns detected."}
                </p>
              </div>
            </div>

            {/* Target URL Pill */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-hidden">
                <Lock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isSafe
                      ? "text-[#047857] dark:text-emerald-400"
                      : "text-[#BE123C] dark:text-rose-400"
                  }`}
                />
                <span className="text-xs font-mono text-[#0F172A] dark:text-[#F8FAFC] truncate select-all">
                  {url}
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-[#64748B] dark:text-[#94A3B8] transition-colors shrink-0"
                title="Copy URL"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#047857]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {isSafe ? (
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-2.5">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider block">
                  Security Checks Passed
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#0F172A] dark:text-[#F8FAFC]">
                  {[
                    "SSL/TLS Certificate Verified",
                    "Clean in Safe Browsing",
                    "No Phishing Signatures",
                    "Zero Malware Flags",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FFF1F2] dark:bg-rose-500/12 border border-[#FECDD3] dark:border-rose-500/25 p-4 space-y-2.5">
                <span className="text-[11px] font-bold text-[#BE123C] dark:text-rose-300 uppercase tracking-wider block">
                  Threat Indicators Detected
                </span>
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const threatsList: string[] =
                      "threatTypes" in result && Array.isArray((result as any).threatTypes)
                        ? (result as any).threatTypes
                        : "lethal_combinations_detected" in result &&
                          (result as any).lethal_combinations_detected?.length > 0
                        ? (result as any).lethal_combinations_detected
                        : "coercion_tactics" in result &&
                          (result as any).coercion_tactics?.length > 0
                        ? (result as any).coercion_tactics
                        : "detected_triggers" in result &&
                          (result as any).detected_triggers?.length > 0
                        ? (result as any).detected_triggers
                        : [
                            (result as any).type
                              ? `${(result as any).type.toUpperCase()} THREAT`
                              : "SUSPICIOUS",
                          ];

                    return threatsList.map((type) => (
                      <span
                        key={type}
                        className="px-2.5 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FECDD3] dark:border-rose-500/30 text-[#BE123C] dark:text-rose-300 text-xs font-semibold font-mono"
                      >
                        {String(type).replace(/_/g, " ")}
                      </span>
                    ));
                  })()}
                </div>
              </div>
            )}

            {showBypassWarning && !isSafe && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-3.5 rounded-xl border border-[#FECDD3] dark:border-rose-500/35 bg-[#FFF1F2] dark:bg-rose-500/15 text-xs text-[#9F1239] dark:text-rose-200 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <FileWarning className="w-4 h-4 shrink-0 mt-0.5 text-[#BE123C] dark:text-rose-400" />
                  <p>
                    <strong>Proceed at your own risk:</strong> PhishGuard cannot protect credentials or downloads on this flagged destination.
                  </p>
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    onClick={() => setShowBypassWarning(false)}
                    className="px-3 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProceed}
                    className="px-3 py-1 rounded-md bg-[#BE123C] text-white text-xs font-bold hover:bg-[#9F1239]"
                  >
                    Confirm &amp; Proceed
                  </button>
                </div>
              </motion.div>
            )}

            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              {isSafe ? (
                <>
                  <button
                    onClick={handleProceed}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-xs transition-colors shadow-sm"
                  >
                    <span>Proceed to Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={onClose}
                    className="py-2.5 px-5 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-white/[0.04] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/[0.08] transition-colors"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={onClose}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-xs transition-colors shadow-sm"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Safety (Recommended)</span>
                  </button>

                  {!showBypassWarning && (
                    <button
                      onClick={() => setShowBypassWarning(true)}
                      className="py-2.5 px-4 rounded-xl border border-[#FECDD3] dark:border-rose-500/35 bg-[#FFF1F2] dark:bg-rose-500/12 text-[#BE123C] dark:text-rose-300 hover:bg-rose-100/70 dark:hover:bg-rose-500/20 text-xs font-semibold transition-colors"
                    >
                      Bypass Warning
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8] pt-2.5 border-t border-[#E2E8F0] dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-[#4F46E5] dark:text-indigo-400" />
                <span>PhishGuard Autonomous Web Shield</span>
              </div>
              {onViewFullReport && (
                <button
                  onClick={() => {
                    onClose();
                    onViewFullReport();
                  }}
                  className="text-[#4F46E5] dark:text-indigo-300 hover:underline flex items-center gap-1 font-semibold"
                >
                  <span>View Forensic Breakdown</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
