"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Clock,
  Shield,
  ShieldAlert,
} from "lucide-react";
import { ThreatRing } from "./ThreatRing";
import type { ScanResult, XaiFactor } from "@/types/scan";
import { useWebShield } from "@/lib/webShieldContext";

interface ThreatResultProps {
  result: ScanResult;
}

const THREAT_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    textClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  safe: {
    label: "SAFE",
    color: "#047857",
    bg: "bg-[#ECFDF5] dark:bg-emerald-500/12",
    border: "border-[#A7F3D0] dark:border-emerald-500/25",
    textClass: "text-[#047857] dark:text-emerald-300",
    Icon: CheckCircle2,
  },
  suspicious: {
    label: "SUSPICIOUS",
    color: "#B45309",
    bg: "bg-[#FFFBEB] dark:bg-amber-500/12",
    border: "border-[#FDE68A] dark:border-amber-500/25",
    textClass: "text-[#B45309] dark:text-amber-300",
    Icon: AlertTriangle,
  },
  warning: {
    label: "WARNING",
    color: "#B45309",
    bg: "bg-[#FFFBEB] dark:bg-amber-500/12",
    border: "border-[#FDE68A] dark:border-amber-500/25",
    textClass: "text-[#B45309] dark:text-amber-300",
    Icon: AlertTriangle,
  },
  malicious: {
    label: "MALICIOUS",
    color: "#BE123C",
    bg: "bg-[#FFF1F2] dark:bg-rose-500/12",
    border: "border-[#FECDD3] dark:border-rose-500/25",
    textClass: "text-[#BE123C] dark:text-rose-300",
    Icon: XCircle,
  },
  blocked: {
    label: "CRITICAL DANGER",
    color: "#BE123C",
    bg: "bg-[#FFF1F2] dark:bg-rose-500/12",
    border: "border-[#FECDD3] dark:border-rose-500/25",
    textClass: "text-[#BE123C] dark:text-rose-300",
    Icon: XCircle,
  },
  unknown: {
    label: "UNKNOWN",
    color: "#64748B",
    bg: "bg-[#F8FAFC] dark:bg-white/[0.04]",
    border: "border-[#E2E8F0] dark:border-white/[0.08]",
    textClass: "text-[#475569] dark:text-[#94A3B8]",
    Icon: HelpCircle,
  },
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function ThreatResult({ result }: ThreatResultProps) {
  const { showPopup } = useWebShield();
  const levelKey = (result.threatLevel || "unknown").toLowerCase();
  const cfg = THREAT_CONFIG[levelKey] ?? THREAT_CONFIG.unknown;
  const { Icon } = cfg;

  const xaiFactors: XaiFactor[] = (result as any).xai_breakdown || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`enterprise-card overflow-hidden border ${cfg.border}`}
    >
      <div className={`${cfg.bg} border-b ${cfg.border} px-6 py-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Icon className="w-6 h-6 shrink-0" style={{ color: cfg.color }} />
            <div>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] font-semibold uppercase tracking-wider">
                Threat Verdict
              </p>
              <h2 className={`text-xl font-extrabold tracking-tight ${cfg.textClass}`}>
                {cfg.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => showPopup(result, result.type === "url" ? result.url : undefined)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors shadow-sm"
            >
              <Shield className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
              <span>Intercept Dialog</span>
            </button>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono uppercase">
              {result.type}
            </span>
          </div>
        </div>
      </div>

      {result.type === "upi" && (result as any).bold_safety_banner && (
        <div className="bg-[#FFFBEB] dark:bg-amber-500/12 border-b border-[#FDE68A] dark:border-amber-500/25 px-6 py-3 flex items-center gap-2.5 text-[#B45309] dark:text-amber-200 font-bold text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{(result as any).bold_safety_banner}</span>
        </div>
      )}

      {result.type === "call" && (result as any).emergency_banner && (
        <div className="bg-[#FFF1F2] dark:bg-rose-500/12 border-b border-[#FECDD3] dark:border-rose-500/25 px-6 py-3 flex items-center gap-2.5 text-[#BE123C] dark:text-rose-200 font-bold text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{(result as any).emergency_banner}</span>
        </div>
      )}

      {result.type === "apk" && (result as any).phone_block_banner && (
        <div className="bg-[#FFF1F2] dark:bg-rose-500/12 border-b border-[#FECDD3] dark:border-rose-500/25 px-6 py-3 flex items-center gap-2.5 text-[#BE123C] dark:text-rose-200 font-bold text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{(result as any).phone_block_banner}</span>
        </div>
      )}

      {result.type === "sms" && (result as any).dlt_warning && (
        <div className="bg-[#FFF1F2] dark:bg-rose-500/12 border-b border-[#FECDD3] dark:border-rose-500/25 px-6 py-3 flex items-center gap-2.5 text-[#BE123C] dark:text-rose-200 font-bold text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>TRAI DLT VIOLATION: {(result as any).dlt_warning}</span>
        </div>
      )}

      {result.type === "guardian" && (
        <div className="bg-[#EEF2FF] dark:bg-indigo-500/12 border-b border-indigo-200 dark:border-indigo-500/25 px-6 py-3 flex items-center gap-2.5 text-[#4F46E5] dark:text-indigo-200 font-bold text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            AUTO-GUARDIAN SWEEP:{" "}
            {(result as any).summary_message || "Device Storage & App Audit Completed"}
          </span>
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="shrink-0 flex flex-col items-center gap-4">
            <ThreatRing
              score={result.riskScore}
              color={cfg.color}
              label="Risk Score"
              size={128}
            />

            {result.type === "sms" && (
              <div className="grid grid-cols-2 gap-3 text-center">
                <ThreatRing
                  score={(result as any).bot_probability ?? 0}
                  color="#4F46E5"
                  label="Bot Prob."
                  size={68}
                  strokeWidth={5}
                />
                <ThreatRing
                  score={(result as any).urgency_score ?? 0}
                  color="#BE123C"
                  label="Urgency"
                  size={68}
                  strokeWidth={5}
                />
              </div>
            )}

            {result.type === "image" && (
              <div className="grid grid-cols-2 gap-3 text-center">
                <ThreatRing
                  score={Math.round((result.details?.aiGeneratedScore ?? 0) * 100)}
                  color="#4F46E5"
                  label="AI Gen."
                  size={68}
                  strokeWidth={5}
                />
                <ThreatRing
                  score={Math.round((result.details?.deepfakeScore ?? 0) * 100)}
                  color="#BE123C"
                  label="Deepfake"
                  size={68}
                  strokeWidth={5}
                />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-4 min-w-0">
            <div>
              <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-1">
                {result.type === "url"
                  ? "Target URL"
                  : result.type === "sms"
                    ? "Sender ID & Compliance"
                    : result.type === "upi"
                      ? "Payee Address & Intent"
                      : result.type === "apk"
                        ? "Target APK Package"
                        : result.type === "call"
                          ? "Claimed Caller"
                          : result.type === "guardian"
                            ? "Device Health Target"
                            : "Target Image"}
              </p>
              <p className="text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono font-semibold truncate">
                {result.type === "url"
                  ? result.url
                  : result.type === "sms"
                    ? `${result.sender_id} (TRAI DLT: ${result.is_dlt_compliant ? "Compliant" : "Violation"
                    })`
                    : result.type === "upi"
                      ? `${result.payee_address} ${result.amount ? `[${result.amount}]` : ""}`
                      : result.type === "apk"
                        ? result.file_name
                        : result.type === "call"
                          ? (result as any).caller_claimed_id || "Audio Voice Stream"
                          : result.type === "guardian"
                            ? `Storage (${(result as any).reclaimable_mb} MB Reclaimable) • ${(result as any).vulnerable_apps_count || 2
                            } Apps Flagged`
                            : result.fileName}
              </p>
            </div>

            {xaiFactors.length > 0 && (
              <div>
                <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-2">
                  Explainable AI (XAI) Threat Attribution
                </p>
                <div className="space-y-2.5 bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5">
                  {xaiFactors.map((factor, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {factor.name}
                        </span>
                        <span className="font-mono font-bold text-[#BE123C] dark:text-rose-400">
                          +{factor.impact}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-[#BE123C] rounded-full"
                          style={{ width: `${Math.min(factor.impact * 1.5, 100)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] leading-tight">
                        {factor.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.type === "apk" && (result as any).steal_capabilities && (
              <div>
                <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Exposed Device Capabilities
                </p>
                <div className="space-y-1 bg-[#FFF1F2] dark:bg-rose-500/12 border border-[#FECDD3] dark:border-rose-500/25 rounded-xl p-3 text-xs text-[#BE123C] dark:text-rose-200">
                  {(result as any).steal_capabilities.map((steal: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <span className="font-bold">•</span>
                      <span>{steal}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {((result as any).action_directive ||
              (result as any).recommended_action ||
              (result as any).recommendedAction) && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#64748B] dark:text-[#94A3B8] font-semibold uppercase tracking-wider">
                    Recommended Action:
                  </span>
                  <span className="font-bold text-[#4F46E5] dark:text-indigo-300 font-mono bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/25 px-2.5 py-0.5 rounded-md">
                    {(result as any).action_directive ||
                      (result as any).recommended_action ||
                      (result as any).recommendedAction}
                  </span>
                </div>
              )}

            <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08]">
              <Clock className="w-3.5 h-3.5" />
              <span>Scanned {formatDate(result.scannedAt)}</span>
              <span>•</span>
              <span className="text-[#047857] dark:text-emerald-400 font-mono font-semibold">
                On-Device Shield Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
