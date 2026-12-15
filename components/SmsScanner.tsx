"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { MessageSquare, ArrowRight, Sparkles, ClipboardPaste } from "lucide-react";
import toast from "react-hot-toast";
import { scanSms, getAxiosErrorMessage } from "@/lib/apiClient";
import type { ScanResult, ScanStatus, ScannerPrefill } from "@/types/scan";

interface SmsScannerProps {
  onResult: (result: ScanResult) => void;
  initialSender?: string;
  initialMessage?: string;
  prefill?: ScannerPrefill | null;
}

export function SmsScanner({
  onResult,
  initialSender = "+91 9876543210",
  initialMessage = "",
  prefill,
}: SmsScannerProps) {
  const [senderId, setSenderId] = useState(initialSender);
  const [messageText, setMessageText] = useState(initialMessage);
  const [status, setStatus] = useState<ScanStatus>("idle");
  const lastNonceRef = useRef<number | null>(null);

  const executeScan = useCallback(
    async (sender: string, msg: string) => {
      if (!msg.trim()) {
        toast.error("Please enter SMS or message text to scan.");
        return;
      }

      setStatus("scanning");
      try {
        const res = await scanSms(sender.trim() || "+91 9876543210", msg.trim());
        onResult({
          ...res,
          message_text: msg.trim(),
          is_mmi_hijack: msg.includes("*401*"),
        } as any);
        setStatus("complete");
        toast.success("SMS & bot inspection complete");
      } catch (err) {
        setStatus("error");
        toast.error(getAxiosErrorMessage(err));
      }
    },
    [onResult]
  );

  useEffect(() => {
    if (prefill && prefill.tab === "sms" && prefill.nonce !== lastNonceRef.current) {
      lastNonceRef.current = prefill.nonce;
      const nextSender = prefill.smsSender ?? "+91 9876543210";
      const nextMsg = prefill.smsMessage ?? "";
      setSenderId(nextSender);
      setMessageText(nextMsg);
      if (prefill.autoRun && nextMsg.trim()) {
        void executeScan(nextSender, nextMsg);
      }
    }
  }, [prefill, executeScan]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeScan(senderId, messageText);
  };

  const isScanning = status === "scanning";
  const isPersonalPhone = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(senderId.trim());

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
            <span>SMS, WhatsApp &amp; Automated Bot Guard</span>
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            Verifies TRAI DLT headers, flags 10-digit consumer impersonation, and scores automated smishing urgency.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#A7F3D0] dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 text-[11px] font-mono text-[#047857] dark:text-emerald-300 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-emerald-400" />
          <span>TRAI DLT Engine</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            Sender ID / Phone Number
          </label>
          <div className="relative">
            <input
              type="text"
              value={senderId}
              onChange={(e) => setSenderId(e.target.value)}
              placeholder="e.g. +91 9876543210 or AD-HDFCBK"
              className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all"
            />
            {isPersonalPhone && (
              <span className="absolute right-2.5 top-2 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FFFBEB] dark:bg-amber-500/15 text-[#B45309] dark:text-amber-300 border border-[#FDE68A] dark:border-amber-500/25">
                10-Digit Mobile
              </span>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
              Message Content (SMS / WhatsApp / Telegram)
            </label>
            <span className="text-[11px] text-[#64748B] font-mono">
              {messageText.length} chars
            </span>
          </div>
          <textarea
            rows={4}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Paste suspicious SMS message text here..."
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const text = await navigator.clipboard.readText();
                  if (text.trim()) {
                    setMessageText(text.trim());
                    toast.success("SMS pasted from clipboard");
                  } else {
                    toast.error("Clipboard is empty");
                  }
                } catch {
                  toast.error("Clipboard access denied — press Ctrl+V");
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors flex items-center gap-1.5"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSenderId("+91 9876543210");
                setMessageText(
                  "Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please immediately contact power officer on +91 9876543210 or install update bill app at http://bescom-bill-update.xyz/app.apk"
                );
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
              <span>Load Electricity Scam Sample</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isScanning || !messageText.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
          >
            {isScanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Analyzing Message...</span>
              </>
            ) : (
              <>
                <span>Scan Message</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
