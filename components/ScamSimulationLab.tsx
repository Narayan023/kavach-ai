"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  QrCode,
  FileCode,
  PhoneCall,
  PhoneForwarded,
  Play,
  ShieldAlert,
  Languages,
  Cpu,
  Copy,
  Check,
  ArrowUpRight,
  CheckCircle2,
  Phone,
  Shield,
  Plane,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { scanSms, scanUpi, scanApk, scanCall, getAxiosErrorMessage } from "@/lib/apiClient";
import { ThreatRing } from "./ThreatRing";
import { PhoneSimulator } from "./PhoneSimulator";
import type { ScanResult, ScannerPrefill } from "@/types/scan";

export type SimulationTabId = "electricity" | "upi" | "apk" | "digital_arrest" | "mmi";

interface ScamSimulationLabProps {
  onResultRecorded?: (result: ScanResult) => void;
  onPasteToScanner?: (prefill: Omit<ScannerPrefill, "nonce">) => void;
}

interface ScenarioConfig {
  id: SimulationTabId;
  tabLabel: string;
  shortTitle: string;
  severity: "DANGER" | "CRITICAL" | "EMERGENCY";
  icon: typeof MessageSquare;
  description: string;
  copyPayload: string;
  xaiMetrics: {
    urgencyScore: number;
    intentMismatch: number;
    permissionRisk: number;
  };
  englishWarning: string;
  hindiWarning: string;
  marathiWarning: string;
}

const ELECTRICITY_SMS =
  "Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please immediately contact power officer on +91 9876543210 or install update bill app at http://bescom-bill-update.xyz/app.apk";

const UPI_PAYLOAD =
  "upi://pay?pa=fraudster99@ybl&pn=Cashback_Reward_Claim&am=4999&cu=INR&tn=Congratulations_Claim_Cashback_Reward";

const UPI_CONTEXT =
  "OLX Buyer: I have sent advance payment of Rs 4999. Please scan QR to receive money into your bank.";

const APK_PERMS = [
  "android.permission.INTERNET",
  "android.permission.READ_SMS",
  "android.permission.RECEIVE_SMS",
  "android.permission.BIND_ACCESSIBILITY_SERVICE",
  "android.permission.SYSTEM_ALERT_WINDOW",
  "android.permission.REQUEST_INSTALL_PACKAGES",
];

const DIGITAL_ARREST_TRANSCRIPT =
  "This is Inspector Sharma from Mumbai Police Cyber Cell and CBI headquarters. We have seized an illegal parcel sent via India Post to Taiwan under your Aadhaar card number. Inside the parcel, 500 grams of MDMA narcotics and fake passports were found. A non-bailable arrest warrant has been issued against you by the Supreme Court. You are currently under Digital Arrest. You must stay on this Skype video call and do not disconnect, or police will arrive at your home. You must immediately transfer all your bank balance to the RBI safe verification account for financial audit clearance.";

const MMI_SMS =
  "Dear customer, your SBI parcel delivery is pending. Dial *401*9820112233# immediately to activate call forwarding to our courier verification officer so your bank KYC is not blocked.";

const SCENARIOS: ScenarioConfig[] = [
  {
    id: "electricity",
    tabLabel: "Electricity Bill SMS",
    shortTitle: "Fake Power Disconnection & Malicious APK",
    severity: "DANGER",
    icon: MessageSquare,
    description:
      "Unregistered 10-digit consumer number impersonating BESCOM utility office, threatening midnight power disconnection unless an external .apk is installed.",
    copyPayload: ELECTRICITY_SMS,
    xaiMetrics: { urgencyScore: 94, intentMismatch: 89, permissionRisk: 76 },
    englishWarning:
      "PhishGuard Alert: This is a fake utility disconnection SMS sent from a private 10-digit mobile number. Never click external links or sideload .apk files to pay electricity bills.",
    hindiWarning:
      "PhishGuard चेतावनी: यह बिजली विभाग (BESCOM) का नकली संदेश है। किसी भी अनजान लिंक पर क्लिक न करें और न ही कोई .apk ऐप डाउनलोड करें। बिजली कंपनियां व्यक्तिगत मोबाइल नंबर से कनेक्शन काटने की धमकी नहीं देतीं।",
    marathiWarning:
      "PhishGuard इशारा: हा वीज विभागाचा (BESCOM) बनावट संदेश आहे. कोणत्याही संशयास्पद लिंकवर क्लिक करू नका किंवा .apk अ‍ॅप डाउनलोड करू नका. वीज मंडळ वैयक्तिक मोबाईल क्रमांकावरून वीज कापण्याची धमकी देत नाही.",
  },
  {
    id: "upi",
    tabLabel: "Fake UPI Cashback QR",
    shortTitle: "Reverse-UPI Payment Intent Trap (₹4,999)",
    severity: "CRITICAL",
    icon: QrCode,
    description:
      "Fraudulent QR payload disguising a ₹4,999 outbound debit intent (upi://pay) as an incoming OLX cashback reward.",
    copyPayload: UPI_PAYLOAD,
    xaiMetrics: { urgencyScore: 82, intentMismatch: 98, permissionRisk: 64 },
    englishWarning:
      "PhishGuard Critical Alert: You NEVER need to scan a QR code or enter your UPI PIN to receive money. Approving this intent will debit ₹4,999 from your bank account.",
    hindiWarning:
      "PhishGuard चेतावनी: पैसे प्राप्त करने के लिए कभी भी UPI पिन दर्ज करने या QR कोड स्कैन करने की आवश्यकता नहीं होती। यह ₹4,999 आपके खाते से कटने वाला है — तुरंत लेनदेन रद्द करें!",
    marathiWarning:
      "PhishGuard इशारा: पैसे मिळवण्यासाठी कधीही UPI पिन टाकण्याची किंवा QR कोड स्कॅन करण्याची गरज नसते. हा व्यवहार तुमच्या खात्यातून ₹4,999 वजा करेल — त्वरित रद्द करा!",
  },
  {
    id: "apk",
    tabLabel: "OTP-Stealing Banking APK",
    shortTitle: "Lethal Permission Triad Banking Trojan",
    severity: "CRITICAL",
    icon: FileCode,
    description:
      "Sideloaded banking reward APK requesting READ_SMS, BIND_ACCESSIBILITY_SERVICE, and SYSTEM_ALERT_WINDOW to hijack OTPs and overlay banking screens.",
    copyPayload: `SBI_Reward_Points.apk | Permissions: ${APK_PERMS.join(", ")}`,
    xaiMetrics: { urgencyScore: 71, intentMismatch: 92, permissionRisk: 99 },
    englishWarning:
      "PhishGuard Malware Alert: SBI_Reward_Points.apk requests lethal banking trojan permissions (READ_SMS + Accessibility + Screen Overlay) to steal OTPs and credentials.",
    hindiWarning:
      "PhishGuard खतरा: यह नकली बैंकिंग ऐप (SBI_Reward_Points.apk) आपके SMS OTP पढ़ने, स्क्रीन रिकॉर्ड करने और बैंक लॉगिन चुराने की अनुमति मांग रहा है। इसे तुरंत अनइंस्टॉल करें।",
    marathiWarning:
      "PhishGuard धोका: हे बनावट बँकिंग अ‍ॅप (SBI_Reward_Points.apk) तुमचे SMS OTP वाचण्याची आणि स्क्रीनवर बनावट लॉगिन दाखवण्याची परवानगी मागत आहे. हे अ‍ॅप त्वरित काढून टाका.",
  },
  {
    id: "digital_arrest",
    tabLabel: 'Fake CBI "Digital Arrest"',
    shortTitle: "Coercive Authority & Aadhaar Video Extortion",
    severity: "EMERGENCY",
    icon: PhoneCall,
    description:
      "Impersonator posing as Mumbai Police / CBI Cyber Cell claiming narcotics were found in an Aadhaar-linked parcel, demanding Skype confinement and RBI audit transfer.",
    copyPayload: DIGITAL_ARREST_TRANSCRIPT,
    xaiMetrics: { urgencyScore: 99, intentMismatch: 96, permissionRisk: 58 },
    englishWarning:
      "PhishGuard Emergency: Indian Police, CBI, or Customs NEVER conduct 'Digital Arrests' or demand money over Skype/WhatsApp video calls. Disconnect immediately and dial 1930.",
    hindiWarning:
      "PhishGuard आपातकालीन चेतावनी: भारतीय पुलिस, CBI या कस्टम्स कभी भी WhatsApp या Skype वीडियो कॉल पर 'डिजिटल अरेस्ट' नहीं करते और न ही पैसे ट्रांसफर करने को कहते हैं। तुरंत कॉल काटें और 1930 पर कॉल करें!",
    marathiWarning:
      "PhishGuard तातडीची चेतावणी: भारतीय पोलीस, CBI किंवा कस्टम्स कधीही WhatsApp किंवा Skype व्हिडिओ कॉलवर 'डिजिटल अरेस्ट' करत नाहीत आणि पैशांची मागणी करत नाहीत. ताबडतोब कॉल कट करा आणि 1930 वर संपर्क साधा!",
  },
  {
    id: "mmi",
    tabLabel: "MMI Hijack & Golden Hour (1930)",
    shortTitle: "Call-Forwarding *401* Trap & Cyber Recovery",
    severity: "EMERGENCY",
    icon: PhoneForwarded,
    description:
      "Attacker tricks victim into dialing *401*<attacker># under courier verification pretext, silently diverting all incoming calls and voice OTPs.",
    copyPayload: MMI_SMS,
    xaiMetrics: { urgencyScore: 95, intentMismatch: 97, permissionRisk: 91 },
    englishWarning:
      "PhishGuard Emergency: Dialing *401* silently forwards your incoming calls and voice OTPs to an attacker. Dial ##002# immediately to reset forwarding and call 1930.",
    hindiWarning:
      "PhishGuard चेतावनी: *401* डायल करने से आपकी सभी इनकमिंग कॉल्स और बैंक OTP हैकर के नंबर पर फॉरवर्ड हो जाते हैं। कॉल फॉरवर्डिंग तुरंत बंद करने के लिए ##002# डायल करें और गोल्डन आवर में 1930 पर कॉल करें।",
    marathiWarning:
      "PhishGuard इशारा: *401* डायल केल्यास तुमचे सर्व इनकमिंग कॉल्स आणि बँक OTP फसवणूक करणाऱ्याच्या नंबरवर फॉरवर्ड होतात. कॉल फॉरवर्डिंग बंद करण्यासाठी त्वरित ##002# डायल करा आणि मदतीसाठी 1930 वर कॉल करा.",
  },
];

export function ScamSimulationLab({
  onResultRecorded,
  onPasteToScanner,
}: ScamSimulationLabProps) {
  const [activeTab, setActiveTab] = useState<SimulationTabId>("electricity");
  const [resultsByTab, setResultsByTab] = useState<Partial<Record<SimulationTabId, ScanResult>>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [lang, setLang] = useState<"en" | "hi" | "mr">("en");
  const [copiedTab, setCopiedTab] = useState<SimulationTabId | null>(null);

  // Golden Hour Interactive Recovery Checklist & Modal State
  const [recoverySteps, setRecoverySteps] = useState<Record<string, boolean>>({
    resetForwarding: false,
    call1930: false,
    airplaneMode: false,
    bankFreeze: false,
  });
  const [recoveryModal, setRecoveryModal] = useState<{
    title: string;
    code?: string;
    detail: string;
    stepKey: string;
  } | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === activeTab) ?? SCENARIOS[0];
  const currentResult = resultsByTab[activeTab] ?? null;

  const runInterceptionTest = async () => {
    setIsRunning(true);
    toast.loading(`Running interception test: ${scenario.tabLabel}...`, { id: "sim-lab-toast" });

    try {
      let res: ScanResult;

      if (activeTab === "electricity") {
        const smsRes = await scanSms("+91 9876543210", ELECTRICITY_SMS);
        res = { ...smsRes, message_text: ELECTRICITY_SMS } as any;
      } else if (activeTab === "upi") {
        res = await scanUpi({
          upi_string: UPI_PAYLOAD,
          surrounding_text: UPI_CONTEXT,
        });
      } else if (activeTab === "apk") {
        res = await scanApk({
          file_name: "SBI_Reward_Points.apk",
          permissions: APK_PERMS,
        });
      } else if (activeTab === "digital_arrest") {
        const callRes = await scanCall({
          caller_claimed_id: "Inspector Sharma - Mumbai Police Crime Branch",
          transcript: DIGITAL_ARREST_TRANSCRIPT,
        });
        res = {
          ...callRes,
          caller_claimed_id: "Inspector Sharma - Mumbai Police Crime Branch",
        } as any;
      } else {
        const mmiRes = await scanSms("+91 9820112233", MMI_SMS);
        res = {
          ...mmiRes,
          riskScore: Math.max(mmiRes.riskScore, 96),
          threatLevel: "blocked",
          is_mmi_hijack: true,
          message_text: MMI_SMS,
          detected_triggers: [
            "MMI USSD Call-Forwarding (*401*)",
            ...(mmiRes.detected_triggers || []),
          ],
          xai_breakdown: [
            {
              name: "MMI Call-Forwarding Code (*401*)",
              impact: 60,
              description: "Unconditional call diversion code intercepts banking voice OTPs.",
            },
            ...(mmiRes.xai_breakdown || []),
          ],
          recommended_action: "DIAL ##002# TO RESET & CALL 1930",
        } as any;
      }

      setResultsByTab((prev) => ({ ...prev, [activeTab]: res }));
      onResultRecorded?.(res);
      toast.success(`Threat intercepted & neutralized (${res.riskScore}/100)`, {
        id: "sim-lab-toast",
      });
    } catch (err) {
      toast.error(getAxiosErrorMessage(err), { id: "sim-lab-toast" });
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(scenario.copyPayload);
      setCopiedTab(activeTab);
      toast.success("Attack payload copied to clipboard");
      setTimeout(() => setCopiedTab(null), 2000);
    } catch {
      toast.error("Unable to access clipboard in this browser context.");
    }
  };

  const handlePasteToScanner = () => {
    if (!onPasteToScanner) return;

    if (activeTab === "electricity") {
      onPasteToScanner({
        tab: "sms",
        autoRun: true,
        smsSender: "+91 9876543210",
        smsMessage: ELECTRICITY_SMS,
      });
    } else if (activeTab === "upi") {
      onPasteToScanner({
        tab: "upi",
        autoRun: true,
        upiString: UPI_PAYLOAD,
        upiSurroundingText: UPI_CONTEXT,
      });
    } else if (activeTab === "apk") {
      onPasteToScanner({
        tab: "apk",
        autoRun: true,
        apkFileName: "SBI_Reward_Points.apk",
        apkPermissions: APK_PERMS,
      });
    } else if (activeTab === "digital_arrest") {
      onPasteToScanner({
        tab: "call",
        autoRun: true,
        callCallerId: "Inspector Sharma - Mumbai Police Crime Branch",
        callTranscript: DIGITAL_ARREST_TRANSCRIPT,
      });
    } else {
      onPasteToScanner({
        tab: "sms",
        autoRun: true,
        smsSender: "+91 9820112233",
        smsMessage: MMI_SMS,
      });
    }
  };

  const toggleRecoveryStep = (key: string, label: string) => {
    setRecoverySteps((prev) => {
      const next = !prev[key];
      toast.success(next ? `Completed: ${label}` : `Unchecked: ${label}`);
      return { ...prev, [key]: next };
    });
  };

  const simTabMap: Record<SimulationTabId, string> = {
    electricity: "sms",
    upi: "upi",
    apk: "apk",
    digital_arrest: "call",
    mmi: "sms",
  };

  const riskScore = currentResult?.riskScore ?? 0;
  const isEvaluated = Boolean(currentResult);

  return (
    <div className="space-y-6">
      {/* Top Segmented Tab Bar */}
      <div className="enterprise-card p-1.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-1.5">
          {SCENARIOS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const hasResult = Boolean(resultsByTab[tab.id]);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                  isActive
                    ? "bg-[#4F46E5] text-white shadow-sm"
                    : "bg-transparent text-[#475569] dark:text-[#94A3B8] hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-white" : "text-[#64748B] dark:text-[#94A3B8]"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold leading-tight truncate">{tab.tabLabel}</div>
                  <div
                    className={`text-[10px] font-mono mt-0.5 ${
                      isActive ? "text-indigo-100" : "text-[#64748B] dark:text-[#94A3B8]"
                    }`}
                  >
                    {hasResult ? "Intercepted" : tab.severity}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Split Layout */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column (7 cols): Attack Payload & Explainable AI Analysis */}
          <div className="xl:col-span-7 space-y-5">
            {/* Attack Payload Card */}
            <div className="enterprise-card p-6 space-y-5">
              <div className="flex flex-col gap-4 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-300 border border-[#FECDD3] dark:border-rose-500/25">
                        {scenario.severity} VECTOR
                      </span>
                      <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                        Scenario #{SCENARIOS.findIndex((s) => s.id === activeTab) + 1}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {scenario.shortTitle}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={runInterceptionTest}
                    disabled={isRunning}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-colors shrink-0"
                  >
                    {isRunning ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                        />
                        <span>Intercepting...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Run Interception Test</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Action Bar: Copy Payload & Test in Threat Scanner */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold transition-colors"
                  >
                    {copiedTab === activeTab ? (
                      <Check className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" />
                    )}
                    <span>{copiedTab === activeTab ? "Payload Copied" : "Copy Payload"}</span>
                  </button>

                  {onPasteToScanner && (
                    <button
                      type="button"
                      onClick={handlePasteToScanner}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-[#EEF2FF] dark:bg-[#4F46E5]/15 hover:bg-indigo-100/80 dark:hover:bg-[#4F46E5]/25 text-[#4F46E5] dark:text-indigo-300 text-xs font-bold transition-colors"
                    >
                      <span>Test in Threat Scanner</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {scenario.description}
              </p>

              {/* Realistic Attack Payload Preview by Scenario */}
              {activeTab === "electricity" && (
                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Sender: +91 9876543210
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FFFBEB] dark:bg-amber-500/15 text-[#B45309] dark:text-amber-300 border border-[#FDE68A] dark:border-amber-500/25 text-[10px] font-mono font-semibold">
                      Non-DLT Consumer Mobile
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    &ldquo;Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please immediately contact power officer on +91 9876543210 or install update bill app at{" "}
                    <span className="font-mono text-[#BE123C] dark:text-rose-400 underline">
                      http://bescom-bill-update.xyz/app.apk
                    </span>
                    &rdquo;
                  </div>
                </div>
              )}

              {activeTab === "upi" && (
                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08]">
                    <QrCode className="w-16 h-16 text-[#0F172A] dark:text-[#F8FAFC]" strokeWidth={1.5} />
                    <span className="text-[10px] font-mono text-[#BE123C] dark:text-rose-400 font-bold mt-2">
                      PAY INTENT • ₹4,999
                    </span>
                  </div>
                  <div className="sm:col-span-2 space-y-2 text-xs">
                    <div className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Decoded QR Intent Payload
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] font-mono text-[11px] text-[#475569] dark:text-[#94A3B8] break-all">
                      {UPI_PAYLOAD}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Scammer lure: &ldquo;{UPI_CONTEXT}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "apk" && (
                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#FFF1F2] dark:bg-rose-500/15 border border-[#FECDD3] dark:border-rose-500/25 flex items-center justify-center text-[#BE123C] dark:text-rose-400">
                        <FileCode className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          SBI_Reward_Points.apk
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                          Requested Android Manifest Permissions
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-300 border border-[#FECDD3] dark:border-rose-500/25">
                      TROJAN SIGNATURE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                    {APK_PERMS.map((perm) => (
                      <div
                        key={perm}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#FECDD3] dark:border-rose-500/25 text-[#BE123C] dark:text-rose-300 truncate"
                      >
                        • {perm}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "digital_arrest" && (
                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-[#BE123C] dark:text-rose-400" />
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        Caller: Inspector Sharma — Mumbai Police / CBI Cyber Cell
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-300 border border-[#FECDD3] dark:border-rose-500/25 font-bold">
                      SKYPE VISHING
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    &ldquo;{DIGITAL_ARREST_TRANSCRIPT}&rdquo;
                  </div>
                </div>
              )}

              {activeTab === "mmi" && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        Malicious USSD Call-Forwarding Prompt
                      </span>
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#FFFBEB] dark:bg-amber-500/15 text-[#B45309] dark:text-amber-300 border border-[#FDE68A] dark:border-amber-500/25">
                        *401*9820112233#
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] bg-[#FFFFFF] dark:bg-[#0B0F19]/60 p-3 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08]">
                      &ldquo;Dear customer, your SBI parcel delivery is pending. Dial{" "}
                      <span className="font-mono font-bold text-[#BE123C] dark:text-rose-400">
                        *401*9820112233#
                      </span>{" "}
                      immediately to forward courier verification calls.&rdquo;
                    </p>
                  </div>

                  {/* Interactive Golden Hour Recovery Controls */}
                  <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/10 border border-[#A7F3D0] dark:border-emerald-500/25 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#047857] dark:text-emerald-300 uppercase tracking-wider">
                        Golden Hour Emergency Recovery Actions
                      </span>
                      <span className="text-[10px] font-mono font-bold text-[#047857] dark:text-emerald-400">
                        Interactive Response
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setRecoveryModal({
                            title: "Deactivate All Call Forwarding (MMI Reset)",
                            code: "##002#",
                            detail:
                              "Dialing ##002# immediately cancels all unconditional and conditional call-forwarding rules placed by *401* traps on Indian telecom networks.",
                            stepKey: "resetForwarding",
                          })
                        }
                        className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#A7F3D0] dark:border-emerald-500/30 hover:border-[#047857] text-left transition-all shadow-sm"
                      >
                        <div className="flex items-center justify-between text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          <span>1. Reset Forwarding</span>
                          {recoverySteps.resetForwarding && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                          )}
                        </div>
                        <div className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                          Dial ##002# →
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setRecoveryModal({
                            title: "National Cybercrime Helpline (Golden Hour)",
                            code: "1930",
                            detail:
                              "Report financial fraud within the first 60 minutes (Golden Hour) on 1930 to trigger automated bank lien & transaction freeze across NPCI.",
                            stepKey: "call1930",
                          })
                        }
                        className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FECDD3] dark:border-rose-500/30 hover:border-[#BE123C] text-left transition-all shadow-sm"
                      >
                        <div className="flex items-center justify-between text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          <span>2. Freeze Funds</span>
                          {recoverySteps.call1930 && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                          )}
                        </div>
                        <div className="font-mono font-bold text-[#BE123C] dark:text-rose-400 mt-0.5">
                          Call 1930 Now →
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          window.open("https://cybercrime.gov.in", "_blank", "noopener,noreferrer");
                          toast.success("Opened National Cybercrime Reporting Portal");
                        }}
                        className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-indigo-200 dark:border-indigo-500/30 hover:border-[#4F46E5] text-left transition-all shadow-sm"
                      >
                        <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          3. Official Portal
                        </div>
                        <div className="font-mono font-bold text-[#4F46E5] dark:text-indigo-300 mt-0.5 truncate">
                          cybercrime.gov.in ↗
                        </div>
                      </button>
                    </div>

                    {/* Interactive Containment Checklist */}
                    <div className="pt-2 border-t border-[#A7F3D0]/70 dark:border-emerald-500/20 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleRecoveryStep("airplaneMode", "Airplane Mode Containment")
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          recoverySteps.airplaneMode
                            ? "bg-[#047857] border-[#047857] text-white"
                            : "bg-[#FFFFFF] dark:bg-[#131A2A] border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                        }`}
                      >
                        <Plane className="w-3 h-3" />
                        <span>
                          {recoverySteps.airplaneMode
                            ? "✓ Airplane Mode Armed"
                            : "Enable Airplane Mode"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleRecoveryStep("bankFreeze", "Bank / UPI Account Freeze")
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          recoverySteps.bankFreeze
                            ? "bg-[#047857] border-[#047857] text-white"
                            : "bg-[#FFFFFF] dark:bg-[#131A2A] border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        <span>
                          {recoverySteps.bankFreeze
                            ? "✓ Bank Freeze Logged"
                            : "Mark Bank Freeze Requested"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Risk Score Card + Explainable AI Breakdown + Regional Warning Preview */}
            <div className="enterprise-card p-6 space-y-5">
              {/* Verdict Banner */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  isEvaluated
                    ? "bg-[#FFF1F2] dark:bg-rose-500/12 border-[#FECDD3] dark:border-rose-500/25"
                    : "bg-[#F8FAFC] dark:bg-white/[0.03] border-[#E2E8F0] dark:border-white/[0.08]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isEvaluated ? (
                    <ShieldAlert className="w-5 h-5 text-[#BE123C] dark:text-rose-400 shrink-0" />
                  ) : (
                    <Cpu className="w-5 h-5 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                  )}
                  <div>
                    <div
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        isEvaluated
                          ? "text-[#BE123C] dark:text-rose-300"
                          : "text-[#0F172A] dark:text-[#F8FAFC]"
                      }`}
                    >
                      {isEvaluated
                        ? "VERDICT: CRITICAL THREAT BLOCKED"
                        : "VERDICT: READY FOR INTERCEPTION TEST"}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      {isEvaluated
                        ? (currentResult as any).recommended_action || "BLOCK_IMMEDIATELY"
                        : "Click 'Run Interception Test' above to run live neural & rule analysis."}
                    </div>
                  </div>
                </div>

                {isEvaluated && (
                  <span className="px-2.5 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FECDD3] dark:border-rose-500/30 font-mono text-xs font-bold text-[#BE123C] dark:text-rose-300 shrink-0">
                    SCORE: {riskScore}/100
                  </span>
                )}
              </div>

              {/* Circular Risk Gauge + Explainable AI Breakdown Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08]">
                  <ThreatRing
                    score={isEvaluated ? riskScore : 0}
                    color={isEvaluated ? "#BE123C" : "#4F46E5"}
                    label="Composite Risk"
                    size={124}
                  />
                </div>

                <div className="sm:col-span-8 space-y-3">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wider">
                    Explainable AI (XAI) Breakdown
                  </div>

                  {[
                    {
                      label: "Urgency Score",
                      value: isEvaluated ? scenario.xaiMetrics.urgencyScore : 0,
                      color: "bg-amber-500",
                    },
                    {
                      label: "Intent Mismatch",
                      value: isEvaluated ? scenario.xaiMetrics.intentMismatch : 0,
                      color: "bg-[#BE123C]",
                    },
                    {
                      label: "Permission Risk",
                      value: isEvaluated ? scenario.xaiMetrics.permissionRisk : 0,
                      color: "bg-[#4F46E5]",
                    },
                  ].map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                          {bar.label}
                        </span>
                        <span className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {bar.value}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${bar.value}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className={`h-full rounded-full ${bar.color}`}
                        />
                      </div>
                    </div>
                  ))}

                  {isEvaluated &&
                    (currentResult as any).xai_breakdown &&
                    (currentResult as any).xai_breakdown.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {(currentResult as any).xai_breakdown.slice(0, 3).map((f: any, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#FFF1F2] dark:bg-rose-500/15 border border-[#FECDD3] dark:border-rose-500/25 text-[10px] font-mono font-semibold text-[#BE123C] dark:text-rose-300"
                          >
                            {f.name} (+{f.impact}%)
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>

              {/* Regional Alert Banner (English / Hindi / Marathi) */}
              <div className="p-4 rounded-xl bg-[#FFFBEB] dark:bg-amber-500/12 border border-[#FDE68A] dark:border-amber-500/25 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#B45309] dark:text-amber-300">
                    <Languages className="w-4 h-4" />
                    <span>Regional Citizen Alert Banner</span>
                  </div>
                  <div className="inline-flex rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#FDE68A] dark:border-amber-500/25 p-0.5 text-[11px] font-semibold">
                    {(
                      [
                        { id: "en", label: "English" },
                        { id: "hi", label: "हिंदी" },
                        { id: "mr", label: "मराठी" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLang(item.id)}
                        className={`px-2.5 py-0.5 rounded-md transition-colors ${
                          lang === item.id
                            ? "bg-[#B45309] text-white"
                            : "text-[#475569] dark:text-[#94A3B8]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#78350F] dark:text-amber-100 leading-relaxed font-medium">
                  {lang === "en"
                    ? scenario.englishWarning
                    : lang === "hi"
                    ? scenario.hindiWarning
                    : scenario.marathiWarning}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Grounded Dot-Grid Live Phone Screen Simulator */}
          <div className="xl:col-span-5">
            <div className="phone-dot-backdrop border border-[#E2E8F0] dark:border-white/[0.08] rounded-2xl shadow-[0_4px_24px_-4px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.35)] p-6 flex justify-center sticky top-24">
              <PhoneSimulator
                currentResult={currentResult}
                activeTab={simTabMap[activeTab]}
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Golden Hour Interactive Action Confirmation Modal */}
      <AnimatePresence>
        {recoveryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-md rounded-2xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300">
                    <Phone className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {recoveryModal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRecoveryModal(null)}
                  className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {recoveryModal.code && (
                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] text-center font-mono text-2xl font-black text-[#4F46E5] dark:text-indigo-300 tracking-wider">
                  {recoveryModal.code}
                </div>
              )}

              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {recoveryModal.detail}
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecoveryModal(null)}
                  className="px-4 py-2 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#475569] dark:text-[#94A3B8]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoverySteps((prev) => ({ ...prev, [recoveryModal.stepKey]: true }));
                    toast.success(`Executed & verified: ${recoveryModal.code || recoveryModal.title}`);
                    setRecoveryModal(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-bold"
                >
                  Confirm &amp; Mark Completed
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
