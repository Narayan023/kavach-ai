"use client";

import React from "react";
import { Cpu, Zap, Link2, MessageSquare, QrCode, FileCode, ArrowUpRight } from "lucide-react";
import type { ScannerPrefill } from "@/types/scan";

interface ActiveEnginesCardProps {
  onQuickTest: (prefill: Omit<ScannerPrefill, "nonce">) => void;
}

const ACTIVE_ENGINES = [
  { name: "Lexical URL Engine", latency: "14ms" },
  { name: "ML Kit OCR", latency: "32ms" },
  { name: "UPI Intent Parser", latency: "9ms" },
  { name: "APK Manifest Guard", latency: "18ms" },
];

export function ActiveEnginesCard({ onQuickTest }: ActiveEnginesCardProps) {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] rounded-2xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.35)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
          <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider">
            Active Detection Engines &amp; Quick Test
          </h3>
        </div>
        <span className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">
          4 Sensors Online
        </span>
      </div>

      {/* 4 Compact Status Pills */}
      <div className="flex flex-wrap gap-2">
        {ACTIVE_ENGINES.map((eng) => (
          <div
            key={eng.name}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/12 border border-[#A7F3D0] dark:border-emerald-500/25 text-[#047857] dark:text-emerald-300 text-xs font-semibold"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-emerald-400" />
            <span>{eng.name}</span>
            <span className="font-mono text-[10px] opacity-75">{eng.latency}</span>
          </div>
        ))}
      </div>

      {/* Compact Quick Test Triggers (Switches tab + populates input + auto-scans) */}
      <div className="pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08] flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] mr-1">
          <Zap className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
          <span>Quick Test:</span>
        </span>

        <button
          type="button"
          onClick={() =>
            onQuickTest({
              tab: "url",
              autoRun: true,
              url: "https://sbi-kyc-update-verify.xyz/login",
            })
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium transition-colors"
        >
          <Link2 className="w-3 h-3 text-[#4F46E5] dark:text-indigo-400" />
          <span>Phishing URL</span>
          <ArrowUpRight className="w-3 h-3 text-[#64748B]" />
        </button>

        <button
          type="button"
          onClick={() =>
            onQuickTest({
              tab: "sms",
              autoRun: true,
              smsSender: "+91 9876543210",
              smsMessage:
                "Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please contact +91 9876543210 or install http://bescom-bill-update.xyz/app.apk",
            })
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium transition-colors"
        >
          <MessageSquare className="w-3 h-3 text-[#B45309] dark:text-amber-400" />
          <span>Utility Smishing</span>
          <ArrowUpRight className="w-3 h-3 text-[#64748B]" />
        </button>

        <button
          type="button"
          onClick={() =>
            onQuickTest({
              tab: "upi",
              autoRun: true,
              upiString:
                "upi://pay?pa=fraudster99@ybl&pn=Cashback_Reward_Claim&am=4999&cu=INR&tn=Claim_Cashback",
              upiSurroundingText: "Scan QR to receive ₹4,999 OLX cashback into your bank.",
            })
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium transition-colors"
        >
          <QrCode className="w-3 h-3 text-[#BE123C] dark:text-rose-400" />
          <span>Reverse-UPI QR</span>
          <ArrowUpRight className="w-3 h-3 text-[#64748B]" />
        </button>

        <button
          type="button"
          onClick={() =>
            onQuickTest({
              tab: "apk",
              autoRun: true,
              apkFileName: "SBI_Reward_Points.apk",
              apkPermissions: [
                "android.permission.INTERNET",
                "android.permission.READ_SMS",
                "android.permission.RECEIVE_SMS",
                "android.permission.BIND_ACCESSIBILITY_SERVICE",
                "android.permission.SYSTEM_ALERT_WINDOW",
                "android.permission.REQUEST_INSTALL_PACKAGES",
              ],
            })
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium transition-colors"
        >
          <FileCode className="w-3 h-3 text-[#BE123C] dark:text-rose-400" />
          <span>Trojan APK</span>
          <ArrowUpRight className="w-3 h-3 text-[#64748B]" />
        </button>
      </div>
    </div>
  );
}
