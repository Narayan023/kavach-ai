"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight, ClipboardPaste } from "lucide-react";
import toast from "react-hot-toast";
import { validateUrl } from "@/lib/validators";
import { scanUrl, getAxiosErrorMessage } from "@/lib/apiClient";
import { useWebShield } from "@/lib/webShieldContext";
import { ScanAnimation } from "./ScanAnimation";
import type { ScanResult, ScanStatus, ScannerPrefill } from "@/types/scan";

interface UrlScannerProps {
  onResult: (result: ScanResult) => void;
  prefill?: ScannerPrefill | null;
}

export function UrlScanner({ onResult, prefill }: UrlScannerProps) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastNonceRef = useRef<number | null>(null);

  const { showPopup, isShieldActive } = useWebShield();

  const executeScan = useCallback(
    async (targetUrl: string) => {
      const { valid, error } = validateUrl(targetUrl);
      if (!valid) {
        setValidationError(error || "Invalid URL");
        toast.error(error || "Invalid URL format");
        return;
      }

      setValidationError(null);
      setStatus("scanning");

      try {
        const result = await scanUrl(targetUrl);
        onResult(result);
        setStatus("complete");
        toast.success("URL inspection complete");

        if (isShieldActive) {
          showPopup(result, targetUrl);
        }
      } catch (err) {
        const msg = getAxiosErrorMessage(err);
        setStatus("error");
        toast.error(msg);
      }
    },
    [isShieldActive, onResult, showPopup]
  );

  useEffect(() => {
    if (
      prefill &&
      prefill.tab === "url" &&
      prefill.nonce !== lastNonceRef.current &&
      prefill.url !== undefined
    ) {
      lastNonceRef.current = prefill.nonce;
      setUrl(prefill.url);
      setValidationError(null);
      if (prefill.autoRun) {
        void executeScan(prefill.url);
      }
    }
  }, [prefill, executeScan]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeScan(url);
  };

  const handleClear = () => {
    setUrl("");
    setValidationError(null);
    setStatus("idle");
    inputRef.current?.focus();
  };

  const isScanning = status === "scanning";

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
            Target URL
          </label>
          <span
            className={`text-[11px] font-mono font-semibold ${
              isShieldActive
                ? "text-[#047857] dark:text-emerald-400"
                : "text-[#64748B] dark:text-[#94A3B8]"
            }`}
          >
            {isShieldActive ? "Real-time Popup Interceptor: Active" : "Web Shield Paused"}
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="relative">
            <div
              className={`relative flex items-center rounded-xl border transition-all duration-150 ${
                validationError
                  ? "border-[#BE123C] bg-[#FFF1F2]/60 dark:bg-rose-950/20"
                  : isScanning
                  ? "border-[#4F46E5] bg-[#EEF2FF]/60 dark:bg-indigo-950/20"
                  : "border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-[#0B0F19]/60 hover:border-slate-300 dark:hover:border-white/[0.15] focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] focus-within:ring-2 focus-within:ring-[#4F46E5]/15"
              }`}
            >
              <Search className="absolute left-3.5 w-4 h-4 text-[#64748B] shrink-0" />

              <input
                ref={inputRef}
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (validationError) setValidationError(null);
                  if (status === "error" || status === "complete") setStatus("idle");
                }}
                placeholder="https://example.com or paste a suspicious link..."
                disabled={isScanning}
                className="flex-1 bg-transparent pl-10 pr-28 py-3 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />

              <div className="absolute right-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text.trim()) {
                        setUrl(text.trim());
                        toast.success("URL pasted from clipboard");
                      } else {
                        toast.error("Clipboard is empty");
                      }
                    } catch {
                      toast.error("Clipboard access denied — press Ctrl+V");
                    }
                  }}
                  disabled={isScanning}
                  title="Paste URL from clipboard"
                  className="px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-white/[0.06] hover:bg-[#E2E8F0] dark:hover:bg-white/[0.12] text-[#475569] dark:text-[#94A3B8] text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Paste</span>
                </button>
                {url && !isScanning && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isScanning || !url.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {isScanning ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Scanning</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {validationError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-1.5 text-xs text-[#BE123C] dark:text-rose-400 ml-1"
                >
                  {validationError}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ScanAnimation type="radar" url={url} />
          </motion.div>
        )}
      </AnimatePresence>

      {!isScanning && (
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Inspects lexical entropy, homoglyph spoofing, Google Safe Browsing, and VirusTotal reputation feeds.
        </p>
      )}
    </div>
  );
}
