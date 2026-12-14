"use client";

import { motion } from "framer-motion";

interface ScanAnimationProps {
  type: "radar" | "pulse";
  url?: string;
}

export function ScanAnimation({ type, url }: ScanAnimationProps) {
  if (type === "radar") {
    return (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.03] p-5">
        <div className="flex items-center gap-5">
          <div className="shrink-0 relative w-16 h-16">
            {[1, 0.7, 0.4].map((scale, i) => (
              <div
                key={i}
                className="absolute inset-0 rounded-full border border-[#4F46E5]/25"
                style={{ transform: `scale(${scale})` }}
              />
            ))}
            <div className="absolute inset-0 rounded-full overflow-hidden">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute w-1/2 h-1/2 top-0 left-1/2 origin-bottom-left"
                style={{
                  background:
                    "linear-gradient(45deg, transparent 30%, rgba(79,70,229,0.12) 60%, rgba(79,70,229,0.35) 100%)",
                }}
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#4F46E5]" />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="w-2 h-2 rounded-full bg-[#4F46E5]"
              />
              <span className="text-xs font-bold text-[#4F46E5] dark:text-indigo-300 tracking-wider uppercase font-mono">
                Analyzing Target
              </span>
            </div>
            {url && (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono truncate">{url}</p>
            )}
            <div className="space-y-1.5 pt-1">
              {["w-3/4", "w-1/2", "w-5/6"].map((w, i) => (
                <div key={i} className={`h-1.5 ${w} rounded-full skeleton`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.03] p-4">
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]"
        />
        <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium">
          Analyzing image for AI generation &amp; deepfake patterns...
        </span>
      </div>
      <div className="mt-3 space-y-1.5">
        {["w-full", "w-4/5", "w-2/3"].map((w, i) => (
          <div key={i} className={`h-1.5 ${w} rounded skeleton`} />
        ))}
      </div>
    </div>
  );
}
