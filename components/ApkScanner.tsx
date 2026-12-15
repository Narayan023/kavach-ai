"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { FileCode, ArrowRight, CheckSquare, Square } from "lucide-react";
import toast from "react-hot-toast";
import { scanApk, getAxiosErrorMessage } from "@/lib/apiClient";
import type { ScanResult, ScanStatus, ScannerPrefill } from "@/types/scan";

interface ApkScannerProps {
  onResult: (result: ScanResult) => void;
  initialFileName?: string;
  prefill?: ScannerPrefill | null;
}

const COMMON_PERMISSIONS = [
  { id: "android.permission.READ_SMS", label: "READ_SMS", desc: "Read inbox SMS & OTP codes" },
  { id: "android.permission.RECEIVE_SMS", label: "RECEIVE_SMS", desc: "Silently intercept live incoming SMS" },
  { id: "android.permission.BIND_ACCESSIBILITY_SERVICE", label: "BIND_ACCESSIBILITY_SERVICE", desc: "Keylogger & full device control" },
  { id: "android.permission.SYSTEM_ALERT_WINDOW", label: "SYSTEM_ALERT_WINDOW", desc: "Overlay fake login UI over banking apps" },
  { id: "android.permission.REQUEST_INSTALL_PACKAGES", label: "REQUEST_INSTALL_PACKAGES", desc: "Silently drop secondary malware APKs" },
  { id: "android.permission.RECORD_AUDIO", label: "RECORD_AUDIO", desc: "Covert room microphone eavesdropping" },
  { id: "android.permission.READ_CALL_LOG", label: "READ_CALL_LOG", desc: "Track call timestamps & dialed numbers" },
  { id: "android.permission.ACCESS_FINE_LOCATION", label: "ACCESS_FINE_LOCATION", desc: "Real-time GPS coordinate tracking" },
];

const PRESETS = [
  {
    name: "SBI_Reward_Points.apk",
    type: "Banking Trojan",
    perms: [
      "android.permission.INTERNET",
      "android.permission.READ_SMS",
      "android.permission.RECEIVE_SMS",
      "android.permission.BIND_ACCESSIBILITY_SERVICE",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.REQUEST_INSTALL_PACKAGES",
    ],
  },
  {
    name: "PM_Kisan_Yojna_List.apk",
    type: "SMS Toll Fraud",
    perms: [
      "android.permission.INTERNET",
      "android.permission.READ_SMS",
      "android.permission.SEND_SMS",
      "android.permission.READ_CONTACTS",
    ],
  },
  {
    name: "AnyDesk_Remote_Support.apk",
    type: "Remote Access (RAT)",
    perms: [
      "android.permission.INTERNET",
      "android.permission.BIND_ACCESSIBILITY_SERVICE",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.RECORD_AUDIO",
    ],
  },
];

export function ApkScanner({
  onResult,
  initialFileName = "SBI_Reward_Points.apk",
  prefill,
}: ApkScannerProps) {
  const [fileName, setFileName] = useState(initialFileName);
  const [selectedPerms, setSelectedPerms] = useState<string[]>(PRESETS[0].perms);
  const [status, setStatus] = useState<ScanStatus>("idle");
  const lastNonceRef = useRef<number | null>(null);

  const executeScan = useCallback(
    async (name: string, perms: string[]) => {
      setStatus("scanning");
      try {
        const res = await scanApk({
          file_name: name.trim() || "Unknown.apk",
          permissions: perms,
        });
        onResult(res);
        setStatus("complete");
        toast.success("APK permission scan complete");
      } catch (err) {
        setStatus("error");
        toast.error(getAxiosErrorMessage(err));
      }
    },
    [onResult]
  );

  useEffect(() => {
    if (prefill && prefill.tab === "apk" && prefill.nonce !== lastNonceRef.current) {
      lastNonceRef.current = prefill.nonce;
      const nextName = prefill.apkFileName ?? "SBI_Reward_Points.apk";
      const nextPerms = prefill.apkPermissions ?? PRESETS[0].perms;
      setFileName(nextName);
      setSelectedPerms(nextPerms);
      if (prefill.autoRun) {
        void executeScan(nextName, nextPerms);
      }
    }
  }, [prefill, executeScan]);

  const togglePermission = (permId: string) => {
    setSelectedPerms((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const loadPreset = (preset: (typeof PRESETS)[0]) => {
    setFileName(preset.name);
    setSelectedPerms(preset.perms);
    toast.success(`Loaded preset: ${preset.name}`);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeScan(fileName, selectedPerms);
  };

  const isScanning = status === "scanning";

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
          <FileCode className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
          <span>APK &amp; Phone Spyware Scanner</span>
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
          Inspects Android manifest permissions for lethal OTP-stealing combinations and banking trojans.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block">
          Sample Suspicious APK Profiles
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => loadPreset(preset)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                fileName === preset.name
                  ? "bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC]"
                  : "bg-[#F8FAFC] dark:bg-white/[0.03] border-[#E2E8F0] dark:border-white/[0.08] hover:border-slate-300 text-[#475569] dark:text-[#94A3B8]"
              }`}
            >
              <div className="text-xs font-bold truncate">{preset.name}</div>
              <div className="text-[10px] text-[#BE123C] dark:text-rose-400 font-mono mt-0.5 font-semibold">
                {preset.type}
              </div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            APK Package / File Name
          </label>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g. SBI_Reward_Points.apk"
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
              Manifest Permissions Matrix ({selectedPerms.length} Selected)
            </label>
            <span className="text-[10px] text-[#64748B] font-mono">
              Toggle permissions to evaluate
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F8FAFC] dark:bg-white/[0.02] border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3 max-h-48 overflow-y-auto">
            {COMMON_PERMISSIONS.map((perm) => {
              const isChecked = selectedPerms.includes(perm.id);
              return (
                <div
                  key={perm.id}
                  onClick={() => togglePermission(perm.id)}
                  className={`p-2 rounded-lg border cursor-pointer transition-all flex items-start gap-2 ${
                    isChecked
                      ? "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#FECDD3] dark:border-rose-500/30 text-[#0F172A] dark:text-[#F8FAFC]"
                      : "bg-[#FFFFFF] dark:bg-[#131A2A] border-[#E2E8F0] dark:border-white/[0.08] text-[#64748B] dark:text-[#94A3B8] hover:border-slate-300"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#BE123C] dark:text-rose-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-bold truncate">{perm.label}</div>
                    <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] leading-tight">
                      {perm.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isScanning}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
          >
            {isScanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Analyzing Permissions...</span>
              </>
            ) : (
              <>
                <span>Scan APK Permissions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
