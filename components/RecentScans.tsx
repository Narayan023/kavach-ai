"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  History,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  QrCode,
  FileCode,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
} from "lucide-react";
import type { ScanResult, ThreatLevel } from "@/types/scan";
import { useWebShield } from "@/lib/webShieldContext";

interface RecentScansProps {
  history: ScanResult[];
  onSelect: (result: ScanResult) => void;
}

const LEVEL_CONFIG: Record<ThreatLevel, { color: string; Icon: typeof CheckCircle2 }> = {
  safe: { color: "text-[#047857] dark:text-emerald-400", Icon: CheckCircle2 },
  suspicious: { color: "text-[#B45309] dark:text-amber-400", Icon: AlertTriangle },
  warning: { color: "text-[#B45309] dark:text-amber-400", Icon: AlertTriangle },
  malicious: { color: "text-[#BE123C] dark:text-rose-400", Icon: XCircle },
  blocked: { color: "text-[#BE123C] dark:text-rose-400", Icon: XCircle },
  unknown: { color: "text-slate-400", Icon: AlertTriangle },
};

function formatRelative(iso: string) {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  } catch {
    return "recent";
  }
}

export function RecentScans({ history, onSelect }: RecentScansProps) {
  const { showPopup } = useWebShield();

  return (
    <div className="enterprise-card p-5">
      <div className="flex items-center gap-2 mb-3.5">
        <History className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
        <h3 className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">
          Recent Scans
        </h3>
        {history.length > 0 && (
          <span className="ml-auto text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-[#475569] dark:text-[#94A3B8]">
            {history.length}
          </span>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            No scans recorded yet.
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]/80 mt-1">
            Run a URL, SMS, UPI, APK, or call scan to inspect results here.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <AnimatePresence>
            {history.map((item, i) => {
              const lvl = LEVEL_CONFIG[item.threatLevel] ?? LEVEL_CONFIG.unknown;
              const { Icon } = lvl;

              let label = "Unknown Target";
              let TypeIcon = Globe;

              if (item.type === "url") {
                try {
                  label = new URL(item.url).hostname;
                } catch {
                  label = item.url;
                }
                TypeIcon = Globe;
              } else if (item.type === "image") {
                label = item.fileName;
                TypeIcon = ImageIcon;
              } else if (item.type === "sms") {
                label = item.sender_id;
                TypeIcon = MessageSquare;
              } else if (item.type === "upi") {
                label = item.payee_address;
                TypeIcon = QrCode;
              } else if (item.type === "apk") {
                label = item.file_name;
                TypeIcon = FileCode;
              } else if (item.type === "call") {
                label = (item as any).caller_claimed_id || "Vishing Call";
                TypeIcon = PhoneCall;
              } else if (item.type === "guardian") {
                label = `Device Sweep (${(item as any).reclaimable_mb ?? 241.5} MB)`;
                TypeIcon = ShieldAlert;
              }

              return (
                <motion.div
                  key={`${item.type}-${item.scannedAt}-${i}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#F8FAFC] dark:hover:bg-white/[0.04] transition-colors group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      showPopup(item, item.type === "url" ? item.url : undefined);
                    }}
                    className="flex-1 flex items-center gap-3 min-w-0 text-left"
                  >
                    <div className="shrink-0 w-7 h-7 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.05] border border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-center group-hover:border-[#4F46E5] transition-colors">
                      <TypeIcon className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#0F172A] dark:text-[#F8FAFC] truncate font-mono font-medium">
                        {label}
                      </p>
                      <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        {formatRelative(item.scannedAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 ml-2 shrink-0">
                    <span className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {item.riskScore}
                    </span>
                    <Icon className={`w-3.5 h-3.5 ${lvl.color}`} />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
