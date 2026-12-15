"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Link2,
  Image as ImageIcon,
  MessageSquare,
  QrCode,
  FileCode,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { UrlScanner } from "./UrlScanner";
import { ImageScanner } from "./ImageScanner";
import { SmsScanner } from "./SmsScanner";
import { UpiScanner } from "./UpiScanner";
import { ApkScanner } from "./ApkScanner";
import { CallScanner } from "./CallScanner";
import { GuardianScanner } from "./GuardianScanner";
import type { ScanResult, ScanTab, ScannerPrefill } from "@/types/scan";

interface ScanToolProps {
  onResult: (result: ScanResult) => void;
  activeTab?: ScanTab;
  onTabChange?: (tab: ScanTab) => void;
  onBugDispatched?: () => void;
  dispatchedBugCount?: number;
  prefill?: ScannerPrefill | null;
}

const tabs: { id: ScanTab; label: string; icon: typeof Link2 }[] = [
  { id: "url", label: "Scan URL", icon: Link2 },
  { id: "image", label: "Scan Image", icon: ImageIcon },
  { id: "sms", label: "SMS Guard", icon: MessageSquare },
  { id: "upi", label: "UPI Shield", icon: QrCode },
  { id: "apk", label: "APK Scanner", icon: FileCode },
  { id: "call", label: "Call Guard", icon: PhoneCall },
  { id: "guardian", label: "Auto-Guardian", icon: ShieldAlert },
];

export function ScanTool({
  onResult,
  activeTab = "url",
  onTabChange,
  onBugDispatched,
  dispatchedBugCount = 0,
  prefill,
}: ScanToolProps) {
  const [currentTab, setCurrentTab] = useState<ScanTab>(activeTab);

  useEffect(() => {
    if (activeTab) setCurrentTab(activeTab);
  }, [activeTab]);

  const handleTabSelect = (tab: ScanTab) => {
    setCurrentTab(tab);
    onTabChange?.(tab);
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] rounded-2xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.35)] overflow-hidden">
      {/* Single-Row Pill Tab Bar */}
      <div className="px-4 pt-4">
        <div className="flex flex-nowrap items-center justify-between gap-1 bg-slate-100 dark:bg-white/[0.05] p-1 rounded-xl overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSelect(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? "bg-[#FFFFFF] dark:bg-[#1E293B] text-[#4F46E5] dark:text-indigo-300 shadow-sm font-semibold"
                    : "text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content container */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {currentTab === "url" && (
            <motion.div
              key="url"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <UrlScanner onResult={onResult} prefill={prefill} />
            </motion.div>
          )}

          {currentTab === "image" && (
            <motion.div
              key="image"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <ImageScanner onResult={onResult} />
            </motion.div>
          )}

          {currentTab === "sms" && (
            <motion.div
              key="sms"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <SmsScanner onResult={onResult} prefill={prefill} />
            </motion.div>
          )}

          {currentTab === "upi" && (
            <motion.div
              key="upi"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <UpiScanner onResult={onResult} prefill={prefill} />
            </motion.div>
          )}

          {currentTab === "apk" && (
            <motion.div
              key="apk"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <ApkScanner onResult={onResult} prefill={prefill} />
            </motion.div>
          )}

          {currentTab === "call" && (
            <motion.div
              key="call"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <CallScanner onResult={onResult} prefill={prefill} />
            </motion.div>
          )}

          {currentTab === "guardian" && (
            <motion.div
              key="guardian"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <GuardianScanner
                onResult={onResult}
                onBugDispatched={onBugDispatched}
                dispatchedBugCount={dispatchedBugCount}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
