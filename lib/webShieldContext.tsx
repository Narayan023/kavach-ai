"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { ScanResult } from "@/types/scan";
import { scanUrl } from "@/lib/apiClient";
import { SafetyPopupModal } from "@/components/SafetyPopupModal";
import toast from "react-hot-toast";

interface WebShieldContextType {
  isShieldActive: boolean;
  toggleShield: () => void;
  isChecking: boolean;
  inspectAndPopup: (targetUrl: string) => Promise<ScanResult | null>;
  showPopup: (result: ScanResult, targetUrl?: string) => void;
  closePopup: () => void;
  currentResult: ScanResult | null;
  lastVisitedUrl: string;
}

const WebShieldContext = createContext<WebShieldContextType | undefined>(undefined);

export function WebShieldProvider({ children }: { children: React.ReactNode }) {
  const [isShieldActive, setIsShieldActive] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [targetUrl, setTargetUrl] = useState<string>("");

  const toggleShield = useCallback(() => {
    setIsShieldActive((prev) => {
      const next = !prev;
      if (next) {
        toast.success("PhishGuard Real-time Web Shield Activated");
      } else {
        toast("PhishGuard Web Shield Paused", { icon: "⚠️" });
      }
      return next;
    });
  }, []);

  const showPopup = useCallback((result: ScanResult, url?: string) => {
    setCurrentResult(result);
    if (url) setTargetUrl(url);
    setIsOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setIsOpen(false);
  }, []);

  const inspectAndPopup = useCallback(
    async (urlToScan: string): Promise<ScanResult | null> => {
      if (!urlToScan || !urlToScan.trim()) {
        toast.error("Please enter a valid website URL");
        return null;
      }

      const normalized = /^https?:\/\//i.test(urlToScan.trim())
        ? urlToScan.trim()
        : `https://${urlToScan.trim()}`;

      setIsChecking(true);
      setTargetUrl(normalized);

      try {
        const result = await scanUrl(normalized);
        setCurrentResult(result);

        if (isShieldActive) {
          setIsOpen(true);
        } else {
          toast("Web Shield is paused — page loaded without interception", { icon: "⚠️" });
        }
        return result;
      } finally {
        setIsChecking(false);
      }
    },
    [isShieldActive]
  );

  return (
    <WebShieldContext.Provider
      value={{
        isShieldActive,
        toggleShield,
        isChecking,
        inspectAndPopup,
        showPopup,
        closePopup,
        currentResult,
        lastVisitedUrl: targetUrl,
      }}
    >
      {children}
      <SafetyPopupModal
        isOpen={isOpen}
        onClose={closePopup}
        result={currentResult}
        targetUrl={targetUrl}
      />
    </WebShieldContext.Provider>
  );
}

export function useWebShield() {
  const context = useContext(WebShieldContext);
  if (!context) {
    throw new Error("useWebShield must be used within a WebShieldProvider");
  }
  return context;
}
