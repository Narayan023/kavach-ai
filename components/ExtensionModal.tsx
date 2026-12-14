"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Chrome, Copy, Check, X, ShieldCheck, ShieldAlert, Radio } from "lucide-react";
import toast from "react-hot-toast";

interface ExtensionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExtensionModal({ isOpen, onClose }: ExtensionModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"instructions" | "preview">("instructions");
  const [previewMode, setPreviewMode] = useState<"safe" | "danger">("safe");

  if (!isOpen) return null;

  const extensionPath = "C:\\Kavach AI\\kavach-extension";

  const handleCopyPath = () => {
    navigator.clipboard.writeText(extensionPath);
    setCopied(true);
    toast.success("Extension folder path copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          className="relative w-full max-w-2xl rounded-2xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] shadow-2xl overflow-hidden z-10"
        >
          <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-white/[0.03] border-b border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/25 text-[#4F46E5] dark:text-indigo-300">
                <Chrome className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                  <span>Kavach AI Browser Extension</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-500/30">
                    Auto-Protection
                  </span>
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Real-time Safe / Danger page alerts on every website navigation.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex border-b border-[#E2E8F0] dark:border-white/[0.08] px-6 pt-3 gap-6">
            <button
              onClick={() => setActiveTab("instructions")}
              className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === "instructions"
                  ? "border-[#4F46E5] text-[#4F46E5] dark:text-indigo-300"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              Setup Guide
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === "preview"
                  ? "border-[#4F46E5] text-[#4F46E5] dark:text-indigo-300"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
              }`}
            >
              In-Browser Preview
            </button>
          </div>

          <div className="p-6">
            {activeTab === "instructions" ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      step: "1",
                      title: "Open Extensions",
                      desc: "In Chrome, Edge, or Brave, navigate to:",
                      badge: "chrome://extensions",
                    },
                    {
                      step: "2",
                      title: "Developer Mode",
                      desc: "Enable the Developer mode switch at top-right.",
                      badge: "Unlocks unpacked load",
                    },
                    {
                      step: "3",
                      title: "Load Unpacked",
                      desc: 'Click "Load unpacked" and choose the extension folder.',
                      badge: "Ready to activate",
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] flex flex-col justify-between"
                    >
                      <div>
                        <span className="w-6 h-6 rounded-full bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-center mb-2">
                          {item.step}
                        </span>
                        <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">{item.desc}</p>
                      </div>
                      <code className="text-[11px] bg-[#FFFFFF] dark:bg-[#0B0F19]/60 px-2 py-1 rounded border border-[#E2E8F0] dark:border-white/[0.08] font-mono text-[#4F46E5] dark:text-indigo-300 mt-2">
                        {item.badge}
                      </code>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider font-mono">
                      Extension Directory Path
                    </span>
                    <button
                      onClick={handleCopyPath}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? "Copied" : "Copy Path"}</span>
                    </button>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC] select-all">
                    {extensionPath}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/12 border border-[#A7F3D0] dark:border-emerald-500/25 flex items-start gap-3">
                  <Radio className="w-5 h-5 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-[#047857] dark:text-emerald-300">
                      Automatic URL Inspection
                    </p>
                    <p className="text-[#065F46] dark:text-emerald-200/80 leading-relaxed">
                      Whenever you open any website, the extension inspects the URL in the background and overlays a Safe or Danger banner directly inside the tab.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Simulate injected extension overlay:
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreviewMode("safe")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        previewMode === "safe"
                          ? "bg-[#047857] border-[#047857] text-white"
                          : "border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
                      }`}
                    >
                      Safe Site
                    </button>
                    <button
                      onClick={() => setPreviewMode("danger")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        previewMode === "danger"
                          ? "bg-[#BE123C] border-[#BE123C] text-white"
                          : "border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]"
                      }`}
                    >
                      Dangerous Site
                    </button>
                  </div>
                </div>

                <div className="relative h-60 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden p-4">
                  <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex-1 bg-[#FFFFFF] dark:bg-[#131A2A] px-3 py-1 rounded border border-[#E2E8F0] dark:border-white/[0.08] text-[11px] font-mono text-[#64748B] truncate">
                      {previewMode === "safe"
                        ? "https://www.wikipedia.org/wiki/Cybersecurity"
                        : "https://secure-login-account-update.xyz/login"}
                    </div>
                  </div>

                  {previewMode === "safe" ? (
                    <div className="absolute top-14 right-4 p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#A7F3D0] dark:border-emerald-500/40 shadow-lg flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#4F46E5] dark:text-indigo-300">
                            KAVACH AI
                          </span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300">
                            WEBSITE SAFE
                          </span>
                        </div>
                        <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          Clean connection • Risk: 2/100
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-x-6 top-16 p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FECDD3] dark:border-rose-500/50 shadow-xl space-y-2">
                      <div className="flex items-center gap-2 text-[#BE123C] dark:text-rose-400">
                        <ShieldAlert className="w-5 h-5" />
                        <span className="text-xs font-extrabold uppercase">
                          Dangerous Website Blocked
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                        Flagged for phishing and credential harvesting.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between">
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Supports Chrome, Edge, Brave &amp; Opera
              </span>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.06] border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
