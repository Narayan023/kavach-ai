"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, ArrowRight, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import { scanCall, scanSms, getAxiosErrorMessage } from "@/lib/apiClient";
import type { ScanResult, ScanStatus, ScannerPrefill } from "@/types/scan";

interface CallScannerProps {
  onResult: (result: ScanResult) => void;
  initialTranscript?: string;
  prefill?: ScannerPrefill | null;
}

const PRESET_CALLS = [
  {
    title: "Fake CBI 'Digital Arrest'",
    badge: "EMERGENCY",
    callerId: "Inspector Sharma - Mumbai Police / CBI Cyber Cell",
    transcript:
      "This is Inspector Sharma from Mumbai Police Cyber Cell and CBI headquarters. We have seized an illegal parcel sent via India Post to Taiwan under your Aadhaar card number. Inside the parcel, 500 grams of MDMA narcotics and fake passports were found. A non-bailable arrest warrant has been issued against you by the Supreme Court. You are currently under Digital Arrest. You must stay on this Skype video call and do not disconnect, or police will arrive at your home. You must immediately transfer all your bank balance to the RBI safe verification account for financial audit clearance.",
  },
  {
    title: "AnyDesk Screen-Share Trap",
    badge: "DANGER",
    callerId: "HDFC Customer Care Officer - Verification Desk",
    transcript:
      "Hello sir, I am calling from HDFC bank refund department. Your Rs 14,999 cashback refund is pending in our system. To verify your device, please open Google Play Store right now and download AnyDesk Remote Support app. Once installed, read the 9-digit address code on your screen so our server can credit the money directly.",
  },
  {
    title: "Live OTP Harvesting Vishing",
    badge: "DANGER",
    callerId: "State Bank of India Security Bureau",
    transcript:
      "Dear customer, an unauthorized debit transaction of Rs 85,000 was just attempted on your credit card from an unknown device in Russia. We have temporarily blocked the card. To reverse this charge immediately, I have sent a 6-digit verification code to your phone. Please read the OTP aloud right now to cancel the debit.",
  },
];

export function CallScanner({ onResult, initialTranscript = "", prefill }: CallScannerProps) {
  const [transcript, setTranscript] = useState(initialTranscript || PRESET_CALLS[0].transcript);
  const [callerId, setCallerId] = useState(PRESET_CALLS[0].callerId);
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const lastNonceRef = useRef<number | null>(null);

  const executeScan = useCallback(
    async (cId: string, script: string) => {
      if (!script.trim()) {
        toast.error("Please enter a call transcript or USSD code to scan.");
        return;
      }

      setStatus("scanning");
      try {
        const trimmed = script.trim();
        const isUssd =
          /\*(?:401|21|61|62|67)\*[0-9+*#]+/i.test(trimmed) ||
          /^(\*#06#|\*#21#|##002#)$/i.test(trimmed);

        if (isUssd) {
          const smsRes = await scanSms(cId.trim() || "Device Dialer", trimmed);
          onResult(smsRes);
          setStatus("complete");
          toast.success("USSD / MMI dialer inspection complete");
          return;
        }

        const res = await scanCall({
          transcript: trimmed,
          caller_claimed_id: cId.trim() || undefined,
        });
        onResult({ ...res, caller_claimed_id: cId.trim() } as any);
        setStatus("complete");
        toast.success("Call vishing analysis complete");
      } catch (err) {
        setStatus("error");
        toast.error(getAxiosErrorMessage(err));
      }
    },
    [onResult]
  );

  useEffect(() => {
    if (prefill && prefill.tab === "call" && prefill.nonce !== lastNonceRef.current) {
      lastNonceRef.current = prefill.nonce;
      const nextCaller = prefill.callCallerId ?? PRESET_CALLS[0].callerId;
      const nextTranscript = prefill.callTranscript ?? PRESET_CALLS[0].transcript;
      setCallerId(nextCaller);
      setTranscript(nextTranscript);
      if (prefill.autoRun && nextTranscript.trim()) {
        void executeScan(nextCaller, nextTranscript);
      }
    }
  }, [prefill, executeScan]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-IN";

        recognition.onresult = (event: any) => {
          let current = "";
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript + " ";
          }
          if (current.trim()) {
            setTranscript(current.trim());
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
          toast.error("Microphone listening stopped.");
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error("Web Speech API not supported in this browser. Please type or load a preset.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      toast("Microphone listening paused.");
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast.success("Listening to live call audio...");
      } catch (e) {
        console.error(e);
      }
    }
  };

  const loadPreset = (preset: (typeof PRESET_CALLS)[0]) => {
    setCallerId(preset.callerId);
    setTranscript(preset.transcript);
    toast.success(`Loaded call script: ${preset.title}`);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await executeScan(callerId, transcript);
  };

  const isScanning = status === "scanning";

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#FFF1F2] dark:bg-rose-500/12 border border-[#FECDD3] dark:border-rose-500/25 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#BE123C] dark:text-rose-400 shrink-0 mt-0.5" />
        <div>
          <div className="text-xs font-bold text-[#BE123C] dark:text-rose-300 uppercase tracking-wide">
            Real-Time Vishing &amp; Digital Arrest Interceptor
          </div>
          <p className="text-xs text-[#9F1239] dark:text-rose-200/90 mt-0.5 leading-relaxed">
            Detects coercive impersonation scams where callers pose as Police, CBI, or Customs demanding video confinement or urgent fund transfers.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block">
          Voice Scam Presets
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PRESET_CALLS.map((preset) => (
            <button
              key={preset.title}
              type="button"
              onClick={() => loadPreset(preset)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                transcript === preset.transcript
                  ? "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#BE123C] text-[#0F172A] dark:text-[#F8FAFC]"
                  : "bg-[#F8FAFC] dark:bg-white/[0.03] border-[#E2E8F0] dark:border-white/[0.08] hover:border-slate-300 text-[#475569] dark:text-[#94A3B8]"
              }`}
            >
              <div className="text-xs font-bold truncate">{preset.title}</div>
              <div className="text-[10px] text-[#BE123C] dark:text-rose-400 font-mono mt-0.5 truncate">
                {preset.callerId}
              </div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
            Claimed Caller Authority / Institution
          </label>
          <input
            type="text"
            value={callerId}
            onChange={(e) => setCallerId(e.target.value)}
            placeholder="e.g. Mumbai Police Cyber Cell or CBI Headquarters"
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
              Call Transcript / USSD Input
            </label>

            <button
              type="button"
              onClick={toggleListening}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                isListening
                  ? "bg-[#BE123C] border-[#BE123C] text-white animate-pulse"
                  : "bg-[#FFFFFF] dark:bg-white/[0.04] border-[#E2E8F0] dark:border-white/[0.08] text-[#4F46E5] dark:text-indigo-300 hover:border-[#4F46E5]"
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Listening Live (Stop)</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>Listen via Microphone</span>
                </>
              )}
            </button>
          </div>

          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Type or speak suspicious conversation, or paste a dialer USSD code (e.g. *401*9876543210#)..."
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] transition-all resize-none leading-relaxed"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isScanning || !transcript.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm"
          >
            {isScanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Analyzing Coercion...</span>
              </>
            ) : (
              <>
                <span>Scan Call Transcript</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
