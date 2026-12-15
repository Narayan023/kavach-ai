"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Shield } from "lucide-react";
import { Sidebar, type AppView } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { ScanTool } from "@/components/ScanTool";
import { ActiveEnginesCard } from "@/components/ActiveEnginesCard";
import { ThreatResult } from "@/components/ThreatResult";
import { RecentScans } from "@/components/RecentScans";
import { LiveWebInterceptor } from "@/components/LiveWebInterceptor";
import { PhoneSimulator } from "@/components/PhoneSimulator";
import { ScamSimulationLab } from "@/components/ScamSimulationLab";
import { ShieldSetupView } from "@/components/ShieldSetupView";
import { AuthGate } from "@/components/AuthGate";
import { useGuardian } from "@/lib/guardianContext";
import { useAuth } from "@/lib/authContext";
import type {
  ScanResult,
  ScanTab,
  GuardianScanResult,
  ScannerPrefill,
} from "@/types/scan";

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  const [activeView, setActiveView] = useState<AppView>("scanner");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [activeTab, setActiveTab] = useState<ScanTab>("url");
  const [scannerPrefill, setScannerPrefill] = useState<ScannerPrefill | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [isBugDispatched, setIsBugDispatched] = useState(false);
  const [dispatchedBugCount, setDispatchedBugCount] = useState(0);

  const { activeBanner, dismissBanner, onAlertSweepRef, onOpenGuardianRef } = useGuardian();

  const handleResult = useCallback((result: ScanResult) => {
    setCurrentResult(result);
    setHistory((prev) => [result, ...prev].slice(0, 10));
  }, []);

  const handleDispatchPrefill = useCallback((prefill: Omit<ScannerPrefill, "nonce">) => {
    setActiveView("scanner");
    setActiveTab(prefill.tab);
    setScannerPrefill({
      ...prefill,
      nonce: Date.now(),
    });
  }, []);

  const handleTriggerScheduledSweep = useCallback(() => {
    setActiveView("scanner");
    setActiveTab("guardian");
    const guardianResult: GuardianScanResult = {
      type: "guardian",
      scan_id: `GUARD-AUTO-${Date.now()}`,
      threatLevel: "blocked",
      riskScore: 88,
      reclaimable_mb: 241.5,
      suspicious_files_count: 1,
      vulnerable_apps_count: 2,
      summary_message: "241.5 MB residual junk found + 1 disguised dropper detected.",
      phone_notification_title: "Scheduled Phone Sweep",
      phone_notification_body: "148 MB Junk Found + 2 App Bugs Detected in QuickPay Wallet",
      xai_breakdown: [
        {
          name: "Double-Extension Disguise (.pdf.apk)",
          impact: 65,
          description: "High-risk masquerade tricking users into installing a banking dropper.",
        },
        {
          name: "Shannon Entropy (7.64 / 8.0)",
          impact: 25,
          description: "Packed binary entropy indicative of encrypted malware payloads.",
        },
      ],
      scannedAt: new Date().toISOString(),
      isMock: false,
    };
    handleResult(guardianResult);
  }, [handleResult]);

  useEffect(() => {
    onAlertSweepRef.current = handleTriggerScheduledSweep;
    onOpenGuardianRef.current = () => {
      setActiveView("scanner");
      setActiveTab("guardian");
    };
  }, [handleTriggerScheduledSweep, onAlertSweepRef, onOpenGuardianRef]);

  // Clean hydration gate before localStorage session is checked
  if (isLoading) {
    return (
      <div className="min-h-screen workspace-canvas flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-11 h-11 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm">
          <Shield className="w-6 h-6 animate-pulse" />
        </div>
        <p className="text-xs font-mono font-semibold text-[#64748B] dark:text-[#94A3B8]">
          Verifying PhishGuard session...
        </p>
      </div>
    );
  }

  // First-page Sign-In / Sign-Up Gate when not authenticated
  if (!isAuthenticated) {
    return <AuthGate />;
  }

  return (
    <div className="min-h-screen workspace-canvas text-[#0F172A] dark:text-[#F8FAFC] flex">
      {/* Fixed Left Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen">
        {/* Compact Single-Row Top Header Bar */}
        <TopHeader
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Sliding In-App Push Notification Banner (when Trigger Alert fires) */}
        <AnimatePresence>
          {activeBanner && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-3.5 rounded-2xl bg-[#FFFBEB] dark:bg-amber-500/12 border border-[#FDE68A] dark:border-amber-500/25 flex items-start justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-[#B45309] dark:text-amber-300 shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#B45309] dark:text-amber-200">
                      {activeBanner.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#B45309]/80 dark:text-amber-300/80">
                      {activeBanner.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-[#92400E] dark:text-amber-100/90 mt-0.5">
                    {activeBanner.body}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      onClick={() => {
                        setActiveView("scanner");
                        setActiveTab("guardian");
                        dismissBanner();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[11px] font-bold transition-colors"
                    >
                      View Junk &amp; Bug Breakdown →
                    </button>
                    <button
                      onClick={dismissBanner}
                      className="text-[11px] font-semibold text-[#B45309] dark:text-amber-200 hover:underline"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={dismissBanner}
                className="p-1 text-[#B45309] dark:text-amber-300 hover:opacity-75"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Focused Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <AnimatePresence mode="wait">
            {activeView === "scanner" && (
              <motion.div
                key="view-scanner"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
              >
                {/* Left: Multi-Modal Scanner + Active Engines Card + Threat Result */}
                <div className="xl:col-span-7 space-y-5">
                  <ScanTool
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    onResult={handleResult}
                    onBugDispatched={() => {
                      setIsBugDispatched(true);
                      setDispatchedBugCount((c) => c + 1);
                    }}
                    dispatchedBugCount={dispatchedBugCount}
                    prefill={scannerPrefill}
                  />

                  <ActiveEnginesCard onQuickTest={handleDispatchPrefill} />

                  {currentResult && <ThreatResult result={currentResult} />}
                </div>

                {/* Right: Grounded Dot-Grid Phone Simulator + Recent Scans */}
                <div className="xl:col-span-5 space-y-5">
                  <div className="phone-dot-backdrop border border-[#E2E8F0] dark:border-white/[0.08] rounded-2xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.35)] p-6 flex justify-center">
                    <PhoneSimulator
                      currentResult={currentResult}
                      activeTab={activeTab}
                      isBugDispatched={isBugDispatched}
                      dispatchedBugCount={dispatchedBugCount}
                    />
                  </div>

                  <RecentScans history={history} onSelect={setCurrentResult} />
                </div>
              </motion.div>
            )}

            {activeView === "lab" && (
              <motion.div
                key="view-lab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <ScamSimulationLab
                  onResultRecorded={(res) => {
                    setCurrentResult(res);
                    setHistory((prev) => [res, ...prev].slice(0, 10));
                  }}
                  onPasteToScanner={handleDispatchPrefill}
                />
              </motion.div>
            )}

            {activeView === "surfer" && (
              <motion.div
                key="view-surfer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <LiveWebInterceptor />
              </motion.div>
            )}

            {activeView === "setup" && (
              <motion.div
                key="view-setup"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <ShieldSetupView
                  onOpenAutoGuardian={() => {
                    setActiveView("scanner");
                    setActiveTab("guardian");
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
