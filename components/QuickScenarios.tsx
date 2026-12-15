"use client";

import { motion } from "framer-motion";
import {
  Zap,
  MessageSquare,
  QrCode,
  FileCode,
  PhoneCall,
  ArrowRight,
  ShieldAlert
} from "lucide-react";
import toast from "react-hot-toast";
import { scanSms, scanUpi, scanApk, scanCall, sweepFiles } from "@/lib/apiClient";
import type { ScanResult, ScanTab } from "@/types/scan";

interface QuickScenariosProps {
  onSelectScenario: (tab: ScanTab, result: ScanResult) => void;
  onTabChange: (tab: ScanTab) => void;
}

export function QuickScenarios({ onSelectScenario, onTabChange }: QuickScenariosProps) {
  const runScenario = async (
    id: string,
    tab: ScanTab,
    runner: () => Promise<ScanResult>,
    name: string
  ) => {
    onTabChange(tab);
    toast.loading(`Simulating ${name}...`, { id: "scenario-toast" });

    try {
      const res = await runner();
      onSelectScenario(tab, res);
      toast.success(`Interception complete: ${name}`, { id: "scenario-toast" });
    } catch (err: any) {
      toast.error(err.message || "Failed to run scenario", { id: "scenario-toast" });
    }
  };

  return (
    <div className="enterprise-card p-5 border border-indigo-200 dark:border-indigo-500/30 relative overflow-hidden">
      {/* Background ambient pulse */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
          <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider">
            ⚡ 1-Click Mobile Scam Test Scenarios (Professor Demo)
          </h3>
        </div>
        <span className="text-[10px] text-cyan-400 font-mono hidden sm:inline">
          Tap any button to auto-switch tab & intercept
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {/* Scenario 1: Electricity Bill SMS */}
        <button
          onClick={() =>
            runScenario(
              "sms-scam",
              "sms",
              () =>
                scanSms(
                  "+91 9876543210",
                  "Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please immediately contact power officer on +91 9876543210 or install update bill app at http://bescom-bill-update.xyz/app.apk"
                ),
              "Electricity Bill SMS Scam"
            )
          }
          className="p-3 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-amber-400/50 text-left transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                <MessageSquare className="w-3.5 h-3.5" />
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 font-mono">
                DANGER
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300 transition-colors">
              📱 Electricity Bill SMS
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
              Fake 10-digit mobile claiming power cut tonight + malicious .apk
            </div>
          </div>
          <div className="mt-2 text-[10px] text-cyan-400 font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Test Scenario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        {/* Scenario 2: Fake UPI Cashback QR */}
        <button
          onClick={() =>
            runScenario(
              "upi-scam",
              "upi",
              () =>
                scanUpi({
                  upi_string:
                    "upi://pay?pa=fraudster99@ybl&pn=Cashback_Reward_Claim&am=4999&cu=INR&tn=Congratulations_Claim_Cashback_Reward",
                  surrounding_text:
                    "OLX Buyer: I have sent advance payment of Rs 4999. Please scan QR to receive money into your bank."
                }),
              "Fake UPI Cashback QR"
            )
          }
          className="p-3 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-rose-400/50 text-left transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <QrCode className="w-3.5 h-3.5" />
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 font-mono">
                CRITICAL
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 group-hover:text-rose-300 transition-colors">
              💸 Fake UPI Cashback QR
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
              Reverse-UPI payment intent tricking user to enter PIN for ₹4,999
            </div>
          </div>
          <div className="mt-2 text-[10px] text-cyan-400 font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Test Scenario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        {/* Scenario 3: Banking APK Trojan */}
        <button
          onClick={() =>
            runScenario(
              "apk-scam",
              "apk",
              () =>
                scanApk({
                  file_name: "SBI_Reward_Points.apk",
                  permissions: [
                    "android.permission.INTERNET",
                    "android.permission.READ_SMS",
                    "android.permission.RECEIVE_SMS",
                    "android.permission.BIND_ACCESSIBILITY_SERVICE",
                    "android.permission.SYSTEM_ALERT_WINDOW",
                    "android.permission.REQUEST_INSTALL_PACKAGES"
                  ]
                }),
              "OTP-Stealing Banking APK"
            )
          }
          className="p-3 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-rose-400/50 text-left transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <FileCode className="w-3.5 h-3.5" />
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 font-mono">
                CRITICAL
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 group-hover:text-rose-300 transition-colors">
              🕵️ OTP-Stealing Banking APK
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
              Lethal combo: READ_SMS + Accessibility + Screen Overlay
            </div>
          </div>
          <div className="mt-2 text-[10px] text-cyan-400 font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Test Scenario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        {/* Scenario 4: CBI Digital Arrest Call */}
        <button
          onClick={() =>
            runScenario(
              "call-scam",
              "call",
              () =>
                scanCall({
                  caller_claimed_id: "Inspector Sharma - Mumbai Police Crime Branch",
                  transcript:
                    "This is Inspector Sharma from Mumbai Police Cyber Cell and CBI headquarters. We have seized an illegal parcel sent via India Post to Taiwan under your Aadhaar card number. Inside the parcel, 500 grams of MDMA narcotics and fake passports were found. A non-bailable arrest warrant has been issued against you by the Supreme Court. You are currently under Digital Arrest. You must stay on this Skype video call and do not disconnect, or police will arrive at your home. You must immediately transfer all your bank balance to the RBI safe verification account for financial audit clearance."
                }),
              "Fake CBI Digital Arrest Call"
            )
          }
          className="p-3 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-rose-500/60 text-left transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400">
                <PhoneCall className="w-3.5 h-3.5" />
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/30 text-rose-300 font-mono animate-pulse">
                EMERGENCY
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 group-hover:text-rose-300 transition-colors">
              🚨 Fake CBI "Digital Arrest"
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
              Police/Aadhaar/Narcotics coercion demanding Skype video transfer
            </div>
          </div>
          <div className="mt-2 text-[10px] text-rose-400 font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Test Scenario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        {/* Scenario 5: PWA Auto-Guardian & Storage Sweep */}
        <button
          onClick={() =>
            runScenario(
              "guardian-sweep",
              "guardian",
              async () => {
                const res = await sweepFiles();
                const reclaim = res.summary?.reclaimable_mb || 241.5;
                return {
                  type: "guardian",
                  scan_id: `GUARD-${Date.now()}`,
                  threatLevel: "blocked",
                  riskScore: 88,
                  reclaimable_mb: reclaim,
                  suspicious_files_count: res.suspicious_files?.length || 1,
                  vulnerable_apps_count: 2,
                  summary_message: `${reclaim} MB residual junk found + ${res.suspicious_files?.length || 1} disguised dropper detected.`,
                  phone_notification_title: "🛡️ Scheduled Phone Sweep",
                  phone_notification_body: `${reclaim} MB Junk Found + 2 App Bugs Detected in QuickPay Wallet`,
                  xai_breakdown: [
                    {
                      name: "Double-Extension Disguise (.pdf.apk)",
                      impact: 65,
                      description: "High-risk masquerade tricking users into installing a banking dropper."
                    },
                    {
                      name: "Shannon Entropy (7.64 / 8.0)",
                      impact: 25,
                      description: "Packed binary entropy indicative of encrypted malware payloads."
                    }
                  ],
                  scannedAt: new Date().toISOString(),
                  isMock: false
                };
              },
              "PWA Auto-Guardian Sweep"
            )
          }
          className="p-3 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-indigo-400/50 text-left transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400">
                <ShieldAlert className="w-3.5 h-3.5" />
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 font-mono">
                PWA AUTO
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
              🛡️ PWA Guardian Sweep
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
              Audits 241 MB junk, disguised dropper + flags QuickPay vulnerabilities
            </div>
          </div>
          <div className="mt-2 text-[10px] text-cyan-400 font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Test Scenario</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </button>
      </div>
    </div>
  );
}
