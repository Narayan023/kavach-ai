"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { QrCode, ArrowRight, Sparkles, ShieldAlert, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { scanUpi, getAxiosErrorMessage } from "@/lib/apiClient";
import type { ScanResult, ScanStatus, ScannerPrefill } from "@/types/scan";

interface UpiScannerProps {
  onResult: (result: ScanResult) => void;
  initialUpi?: string;
  prefill?: ScannerPrefill | null;
}

export function UpiScanner({ onResult, initialUpi = "", prefill }: UpiScannerProps) {
  const [upiString, setUpiString] = useState(initialUpi);
  const [surroundingText, setSurroundingText] = useState("");
  const [qrBase64, setQrBase64] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<ScanStatus>("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastNonceRef = useRef<number | null>(null);

  const executeScan = useCallback(
    async (upiVal: string, ctxVal: string, qrVal: string | null) => {
      if (!upiVal.trim() && !qrVal) {
        toast.error("Please paste a UPI string or upload a QR Code image.");
        return;
      }

      setStatus("scanning");
      try {
        const res = await scanUpi({
          upi_string: upiVal.trim(),
          qr_image_base64: qrVal || undefined,
          surrounding_text: ctxVal.trim() || undefined,
        });
        onResult(res);
        setStatus("complete");
        toast.success("UPI intent scan complete");
      } catch (err) {
        setStatus("error");
        toast.error(getAxiosErrorMessage(err));
      }
    },
    [onResult]
  );

  useEffect(() => {
    if (prefill && prefill.tab === "upi" && prefill.nonce !== lastNonceRef.current) {
      lastNonceRef.current = prefill.nonce;
      const nextUpi = prefill.upiString ?? "";
      const nextCtx = prefill.upiSurroundingText ?? "";
      setUpiString(nextUpi);
      setSurroundingText(nextCtx);
      if (prefill.autoRun && nextUpi.trim()) {
        void executeScan(nextUpi, nextCtx, null);
      }
    }
  }, [prefill, executeScan]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setQrBase64(reader.result as string);
      toast.success("QR Code image loaded");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeScan(upiString, surroundingText, qrBase64);
  };

  const isScanning = status === "scanning";

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#FFF1F2] dark:bg-rose-500/12 border border-[#FECDD3] dark:border-rose-500/25 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#BE123C] dark:text-rose-400 shrink-0 mt-0.5" />
        <div>
          <div className="text-xs font-bold text-[#BE123C] dark:text-rose-300 uppercase tracking-wide">
            UPI Reverse-Payment Rule
          </div>
          <p className="text-xs text-[#9F1239] dark:text-rose-200/90 mt-0.5 leading-relaxed">
            <strong>You never need to enter a UPI PIN or scan a QR code to receive money.</strong> Attackers disguise outbound debit links as refunds or cashback claims.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            Raw UPI Payment Link / QR Payload
          </label>
          <input
            type="text"
            value={upiString}
            onChange={(e) => setUpiString(e.target.value)}
            placeholder="upi://pay?pa=fraudster@ybl&pn=Cashback_Reward&am=4999&cu=INR"
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            OR Upload QR Code Screenshot
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#CBD5E1] dark:border-white/[0.14] hover:border-[#4F46E5] rounded-xl p-4 text-center cursor-pointer bg-[#F8FAFC] dark:bg-white/[0.02] hover:bg-[#EEF2FF]/40 dark:hover:bg-[#4F46E5]/10 transition-all flex flex-col items-center justify-center gap-1"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            {fileName ? (
              <div className="flex items-center gap-2 text-[#4F46E5] dark:text-indigo-300 text-xs font-bold font-mono">
                <CheckCircle2 className="w-4 h-4" />
                <span>{fileName} (Ready for QR decoding)</span>
              </div>
            ) : (
              <>
                <QrCode className="w-5 h-5 text-[#4F46E5] dark:text-indigo-400" />
                <span className="text-xs text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
                  Click to upload QR code image
                </span>
                <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Decodes embedded upi://pay intent parameters
                </span>
              </>
            )}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            Surrounding Context / Chat (Optional)
          </label>
          <input
            type="text"
            value={surroundingText}
            onChange={(e) => setSurroundingText(e.target.value)}
            placeholder="e.g. OLX buyer asked me to scan QR to receive ₹4,999 advance"
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setUpiString(
                "upi://pay?pa=fraudster99@ybl&pn=Cashback_Reward_Claim&am=4999&cu=INR&tn=Congratulations_Claim_Cashback_Reward"
              );
              setSurroundingText(
                "OLX Buyer: I have sent advance payment of Rs 4999. Please scan QR to receive money into your bank."
              );
            }}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
            <span>Load Fake Cashback Payload</span>
          </button>

          <button
            type="submit"
            disabled={isScanning || (!upiString.trim() && !qrBase64)}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
          >
            {isScanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Evaluating Intent...</span>
              </>
            ) : (
              <>
                <span>Scan UPI Intent</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
