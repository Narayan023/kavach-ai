"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  QrCode,
  FileCode,
  PhoneCall,
  PhoneForwarded,
  Play,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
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
  ClipboardPaste,
  Trash2,
  RotateCcw,
  Upload,
  Mic,
  MicOff,
  CheckSquare,
  Square,
  Camera,
  FileAudio,
} from "lucide-react";
import toast from "react-hot-toast";
import { scanSms, scanUpi, scanApk, scanCall, getAxiosErrorMessage } from "@/lib/apiClient";
import { formatFileSize } from "@/lib/validators";
import { ThreatRing } from "./ThreatRing";
import { PhoneSimulator } from "./PhoneSimulator";
import type { ScanResult, ScannerPrefill } from "@/types/scan";

export type SimulationTabId = "electricity" | "upi" | "apk" | "digital_arrest" | "mmi";

interface ScamSimulationLabProps {
  onResultRecorded?: (result: ScanResult) => void;
  onPasteToScanner?: (prefill: Omit<ScannerPrefill, "nonce">) => void;
}

const SAMPLE_ELECTRICITY_SENDER = "+91 9876543210";
const SAMPLE_ELECTRICITY_SMS =
  "Dear customer, your electricity power will be disconnected tonight at 9:30 PM from BESCOM power office because your previous month bill was not updated. Please immediately contact power officer on +91 9876543210 or install update bill app at http://bescom-bill-update.xyz/app.apk";

const SAMPLE_UPI_PAYLOAD =
  "upi://pay?pa=fraudster99@ybl&pn=Cashback_Reward_Claim&am=4999&cu=INR&tn=Congratulations_Claim_Cashback_Reward";
const SAMPLE_UPI_CONTEXT =
  "OLX Buyer: I have sent advance payment of Rs 4999. Please scan QR to receive money into your bank.";

const SAMPLE_APK_NAME = "SBI_Reward_Points.apk";
const SAMPLE_APK_PERMS = [
  "android.permission.INTERNET",
  "android.permission.READ_SMS",
  "android.permission.RECEIVE_SMS",
  "android.permission.BIND_ACCESSIBILITY_SERVICE",
  "android.permission.SYSTEM_ALERT_WINDOW",
  "android.permission.REQUEST_INSTALL_PACKAGES",
];

const APK_PERMISSION_OPTIONS = [
  { id: "android.permission.READ_SMS", label: "READ_SMS", desc: "Read inbox SMS & OTP codes" },
  { id: "android.permission.RECEIVE_SMS", label: "RECEIVE_SMS", desc: "Intercept live incoming SMS" },
  { id: "android.permission.BIND_ACCESSIBILITY_SERVICE", label: "BIND_ACCESSIBILITY_SERVICE", desc: "Keylogger & full UI control" },
  { id: "android.permission.SYSTEM_ALERT_WINDOW", label: "SYSTEM_ALERT_WINDOW", desc: "Fake login screen overlay" },
  { id: "android.permission.REQUEST_INSTALL_PACKAGES", label: "REQUEST_INSTALL_PACKAGES", desc: "Silently drop secondary APKs" },
  { id: "android.permission.RECORD_AUDIO", label: "RECORD_AUDIO", desc: "Microphone eavesdropping" },
];

const SAMPLE_CALLER_ID = "Inspector Sharma - Mumbai Police Crime Branch";
const SAMPLE_CALL_TRANSCRIPT =
  "This is Inspector Sharma from Mumbai Police Cyber Cell and CBI headquarters. We have seized an illegal parcel sent via India Post to Taiwan under your Aadhaar card number. Inside the parcel, 500 grams of MDMA narcotics and fake passports were found. A non-bailable arrest warrant has been issued against you by the Supreme Court. You are currently under Digital Arrest. You must stay on this Skype video call and do not disconnect, or police will arrive at your home. You must immediately transfer all your bank balance to the RBI safe verification account for financial audit clearance.";

const SAMPLE_MMI_INPUT =
  "Dear customer, your SBI parcel delivery is pending. Dial *401*9820112233# immediately to activate call forwarding to our courier verification officer so your bank KYC is not blocked.";

interface ScenarioMeta {
  id: SimulationTabId;
  tabLabel: string;
  shortTitle: string;
  severity: "DANGER" | "CRITICAL" | "EMERGENCY";
  icon: typeof MessageSquare;
  description: string;
  englishWarning: string;
  hindiWarning: string;
  marathiWarning: string;
}

const SCENARIOS: ScenarioMeta[] = [
  {
    id: "electricity",
    tabLabel: "Electricity Bill SMS",
    shortTitle: "Utility Smishing & Malicious APK Inspector",
    severity: "DANGER",
    icon: MessageSquare,
    description:
      "Paste or edit any SMS/WhatsApp message and sender ID to test TRAI DLT header compliance, urgency coercion, and embedded .apk links.",
    englishWarning:
      "PhishGuard Alert: Utility providers never demand immediate payment or .apk downloads via personal 10-digit mobile numbers.",
    hindiWarning:
      "PhishGuard चेतावनी: बिजली विभाग व्यक्तिगत मोबाइल नंबर से कनेक्शन काटने की धमकी नहीं देता और न ही कोई .apk ऐप डाउनलोड करने को कहता है।",
    marathiWarning:
      "PhishGuard इशारा: वीज मंडळ वैयक्तिक मोबाईल क्रमांकावरून वीज कापण्याची धमकी देत नाही किंवा .apk अ‍ॅप डाउनलोड करण्यास सांगत नाही.",
  },
  {
    id: "upi",
    tabLabel: "Fake UPI Cashback QR",
    shortTitle: "Reverse-UPI Payment Intent & QR Analyzer",
    severity: "CRITICAL",
    icon: QrCode,
    description:
      "Upload a QR screenshot or paste any upi://pay link and chat lure to dynamically parse payee address (pa), merchant (pn), and debit amount (am).",
    englishWarning:
      "PhishGuard Critical Alert: You NEVER need to scan a QR code or enter your UPI PIN to receive money.",
    hindiWarning:
      "PhishGuard चेतावनी: पैसे प्राप्त करने के लिए कभी भी UPI पिन दर्ज करने या QR कोड स्कैन करने की आवश्यकता नहीं होती।",
    marathiWarning:
      "PhishGuard इशारा: पैसे मिळवण्यासाठी कधीही UPI पिन टाकण्याची किंवा QR कोड स्कॅन करण्याची गरज नसते.",
  },
  {
    id: "apk",
    tabLabel: "OTP-Stealing Banking APK",
    shortTitle: "Android APK File & Permission Triad Lab",
    severity: "CRITICAL",
    icon: FileCode,
    description:
      "Upload a .apk file or enter an APK name/URL and toggle Android manifest permissions to evaluate banking trojan and OTP-theft risk.",
    englishWarning:
      "PhishGuard Malware Alert: Apps combining READ_SMS, Accessibility Services, and Screen Overlay can silently intercept bank OTPs.",
    hindiWarning:
      "PhishGuard खतरा: READ_SMS, Accessibility और Screen Overlay मांगने वाले अनजान .apk ऐप्स आपके बैंक OTP चुरा सकते हैं।",
    marathiWarning:
      "PhishGuard धोका: READ_SMS, Accessibility आणि Screen Overlay परवानगी मागणारे अनोळखी .apk अ‍ॅप्स तुमचे बँक OTP चोरू शकतात.",
  },
  {
    id: "digital_arrest",
    tabLabel: 'Fake CBI "Digital Arrest"',
    shortTitle: "Coercive Vishing & Digital Arrest Detector",
    severity: "EMERGENCY",
    icon: PhoneCall,
    description:
      "Paste a suspicious call transcript, speak via microphone, or attach a call screenshot/recording to detect police/CBI/RBI coercion tactics.",
    englishWarning:
      "PhishGuard Emergency: Indian Police, CBI, or Customs NEVER conduct 'Digital Arrests' or demand money over Skype/WhatsApp video calls.",
    hindiWarning:
      "PhishGuard आपातकालीन चेतावनी: भारतीय पुलिस, CBI या कस्टम्स कभी भी WhatsApp या Skype वीडियो कॉल पर 'डिजिटल अरेस्ट' नहीं करते। तुरंत 1930 पर कॉल करें।",
    marathiWarning:
      "PhishGuard तातडीची चेतावणी: भारतीय पोलीस, CBI किंवा कस्टम्स कधीही WhatsApp किंवा Skype व्हिडिओ कॉलवर 'डिजिटल अरेस्ट' करत नाहीत. त्वरित 1930 वर कॉल करा.",
  },
  {
    id: "mmi",
    tabLabel: "MMI Hijack & Golden Hour (1930)",
    shortTitle: "USSD Call-Forwarding (*401*) & Cyber Recovery",
    severity: "EMERGENCY",
    icon: PhoneForwarded,
    description:
      "Test any dialer USSD code (*401*, *21*, *61*, *62*, *67*, or safe diagnostic *#06#) for silent voice-OTP forwarding hijacks.",
    englishWarning:
      "PhishGuard Emergency: Dialing *401* or *21* forwards your calls and voice OTPs to an attacker. Dial ##002# immediately to reset and call 1930.",
    hindiWarning:
      "PhishGuard चेतावनी: *401* डायल करने से आपकी कॉल्स और OTP फॉरवर्ड हो जाते हैं। बंद करने के लिए ##002# डायल करें और 1930 पर कॉल करें।",
    marathiWarning:
      "PhishGuard इशारा: *401* डायल केल्यास तुमचे कॉल्स आणि OTP फॉरवर्ड होतात. बंद करण्यासाठी ##002# डायल करा आणि 1930 वर कॉल करा.",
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

  // Tab 1 State (SMS)
  const [smsSender, setSmsSender] = useState(SAMPLE_ELECTRICITY_SENDER);
  const [smsMessage, setSmsMessage] = useState(SAMPLE_ELECTRICITY_SMS);

  // Tab 2 State (UPI + QR Upload)
  const [upiString, setUpiString] = useState(SAMPLE_UPI_PAYLOAD);
  const [upiContext, setUpiContext] = useState(SAMPLE_UPI_CONTEXT);
  const [upiQrPreview, setUpiQrPreview] = useState<string | null>(null);
  const [upiQrName, setUpiQrName] = useState<string | null>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const qrCameraInputRef = useRef<HTMLInputElement>(null);

  // Tab 3 State (APK File Upload + Permissions)
  const [apkName, setApkName] = useState(SAMPLE_APK_NAME);
  const [apkFileSize, setApkFileSize] = useState<number | null>(null);
  const [apkPerms, setApkPerms] = useState<string[]>(SAMPLE_APK_PERMS);
  const apkInputRef = useRef<HTMLInputElement>(null);

  // Tab 4 State (Call Transcript + Mic + Evidence)
  const [callCallerId, setCallCallerId] = useState(SAMPLE_CALLER_ID);
  const [callTranscript, setCallTranscript] = useState(SAMPLE_CALL_TRANSCRIPT);
  const [callEvidenceName, setCallEvidenceName] = useState<string | null>(null);
  const [callEvidenceSize, setCallEvidenceSize] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const callFileInputRef = useRef<HTMLInputElement>(null);

  // Tab 5 State (MMI USSD + Golden Hour)
  const [mmiInput, setMmiInput] = useState(SAMPLE_MMI_INPUT);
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
          if (current.trim()) setCallTranscript(current.trim());
        };
        recognition.onerror = () => {
          setIsListening(false);
          toast.error("Microphone capture stopped.");
        };
        recognition.onend = () => setIsListening(false);
        recognitionRef.current = recognition;
      }
    }
  }, []);

  const scenario = SCENARIOS.find((s) => s.id === activeTab) ?? SCENARIOS[0];
  const currentResult = resultsByTab[activeTab] ?? null;

  const getActivePayloadText = (): string => {
    if (activeTab === "electricity") return smsMessage;
    if (activeTab === "upi") return upiString;
    if (activeTab === "apk") return `${apkName} | Permissions: ${apkPerms.join(", ")}`;
    if (activeTab === "digital_arrest") return callTranscript;
    return mmiInput;
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.error("Clipboard is empty.");
        return;
      }
      if (activeTab === "electricity") setSmsMessage(text);
      else if (activeTab === "upi") setUpiString(text);
      else if (activeTab === "apk") setApkName(text.trim());
      else if (activeTab === "digital_arrest") setCallTranscript(text);
      else setMmiInput(text);
      toast.success("Pasted from clipboard");
    } catch {
      toast.error("Clipboard access denied—use Ctrl+V directly inside the input field.");
    }
  };

  const handleClearTab = () => {
    if (activeTab === "electricity") {
      setSmsSender("");
      setSmsMessage("");
    } else if (activeTab === "upi") {
      setUpiString("");
      setUpiContext("");
      setUpiQrPreview(null);
      setUpiQrName(null);
    } else if (activeTab === "apk") {
      setApkName("");
      setApkFileSize(null);
      setApkPerms([]);
    } else if (activeTab === "digital_arrest") {
      setCallCallerId("");
      setCallTranscript("");
      setCallEvidenceName(null);
      setCallEvidenceSize(null);
    } else {
      setMmiInput("");
    }
    setResultsByTab((prev) => {
      const copy = { ...prev };
      delete copy[activeTab];
      return copy;
    });
    toast("Cleared current tab inputs");
  };

  const handleLoadSample = () => {
    if (activeTab === "electricity") {
      setSmsSender(SAMPLE_ELECTRICITY_SENDER);
      setSmsMessage(SAMPLE_ELECTRICITY_SMS);
    } else if (activeTab === "upi") {
      setUpiString(SAMPLE_UPI_PAYLOAD);
      setUpiContext(SAMPLE_UPI_CONTEXT);
    } else if (activeTab === "apk") {
      setApkName(SAMPLE_APK_NAME);
      setApkFileSize(null);
      setApkPerms(SAMPLE_APK_PERMS);
    } else if (activeTab === "digital_arrest") {
      setCallCallerId(SAMPLE_CALLER_ID);
      setCallTranscript(SAMPLE_CALL_TRANSCRIPT);
    } else {
      setMmiInput(SAMPLE_MMI_INPUT);
    }
    toast.success(`Loaded ${scenario.tabLabel} sample payload`);
  };

  const handleQrFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setUpiQrName(file.name);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setUpiQrPreview(dataUrl);

      if (typeof window !== "undefined" && "BarcodeDetector" in window) {
        try {
          const img = new Image();
          img.src = dataUrl;
          await new Promise((res) => (img.onload = res));
          const detector = new (window as any).BarcodeDetector({ formats: ["qr_code"] });
          const codes = await detector.detect(img);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            setUpiString(codes[0].rawValue);
            toast.success("Decoded QR payload into UPI URI field");
            return;
          }
        } catch {
          // Fallback to server/image scan
        }
      }
      toast.success(`Loaded QR image: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleApkFileSelected = (file: File | undefined) => {
    if (!file) return;
    setApkName(file.name);
    setApkFileSize(file.size);
    toast.success(`Loaded APK package: ${file.name} (${formatFileSize(file.size)})`);
  };

  const handleCallEvidenceSelected = (file: File | undefined) => {
    if (!file) return;
    setCallEvidenceName(file.name);
    setCallEvidenceSize(file.size);
    toast.success(`Attached call evidence: ${file.name}`);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error("SpeechRecognition is not supported in this browser. Type or paste transcript.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast.success("Listening via microphone...");
      } catch {
        setIsListening(false);
      }
    }
  };

  const runInterceptionTest = async () => {
    if (activeTab === "electricity" && !smsMessage.trim()) {
      toast.error("Please enter an SMS message to test.");
      return;
    }
    if (activeTab === "upi" && !upiString.trim() && !upiQrPreview) {
      toast.error("Please enter a UPI URI or upload a QR image.");
      return;
    }
    if (activeTab === "apk" && !apkName.trim()) {
      toast.error("Please enter an APK name/URL or upload a .apk file.");
      return;
    }
    if (activeTab === "digital_arrest" && !callTranscript.trim()) {
      toast.error("Please enter a call transcript to test.");
      return;
    }
    if (activeTab === "mmi" && !mmiInput.trim()) {
      toast.error("Please enter a USSD/MMI code or message to test.");
      return;
    }

    setIsRunning(true);
    toast.loading(`Analyzing ${scenario.tabLabel}...`, { id: "sim-lab-toast" });

    try {
      let res: ScanResult;

      if (activeTab === "electricity") {
        const smsRes = await scanSms(smsSender.trim() || "+91 9876543210", smsMessage.trim());
        res = { ...smsRes, message_text: smsMessage.trim() } as any;
      } else if (activeTab === "upi") {
        res = await scanUpi({
          upi_string: upiString.trim(),
          qr_image_base64: upiQrPreview || undefined,
          surrounding_text: upiContext.trim() || undefined,
        });
      } else if (activeTab === "apk") {
        res = await scanApk({
          file_name: apkName.trim() || "Unknown.apk",
          permissions: apkPerms,
          file_size_bytes: apkFileSize || undefined,
        });
      } else if (activeTab === "digital_arrest") {
        const callRes = await scanCall({
          caller_claimed_id: callCallerId.trim() || "Unknown Caller",
          transcript: callTranscript.trim(),
        });
        res = {
          ...callRes,
          caller_claimed_id: callCallerId.trim() || "Unknown Caller",
        } as any;
      } else {
        const mmiRes = await scanSms("Device Dialer / SMS", mmiInput.trim());
        const isForwardCode = /\*(?:401|21|61|62|67)\*[0-9+*#]+/i.test(mmiInput);
        res = {
          ...mmiRes,
          is_mmi_hijack: isForwardCode,
          message_text: mmiInput.trim(),
        } as any;
      }

      setResultsByTab((prev) => ({ ...prev, [activeTab]: res }));
      onResultRecorded?.(res);
      toast.success(`Analysis complete (${res.riskScore}/100)`, { id: "sim-lab-toast" });
    } catch (err) {
      toast.error(getAxiosErrorMessage(err), { id: "sim-lab-toast" });
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyPayload = async () => {
    const text = getActivePayloadText();
    if (!text.trim()) {
      toast.error("Nothing to copy.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTab(activeTab);
      toast.success("Payload copied to clipboard");
      setTimeout(() => setCopiedTab(null), 2000);
    } catch {
      toast.error("Unable to access clipboard.");
    }
  };

  const handlePasteToScanner = () => {
    if (!onPasteToScanner) return;

    if (activeTab === "electricity") {
      onPasteToScanner({
        tab: "sms",
        autoRun: true,
        smsSender: smsSender || SAMPLE_ELECTRICITY_SENDER,
        smsMessage: smsMessage || SAMPLE_ELECTRICITY_SMS,
      });
    } else if (activeTab === "upi") {
      onPasteToScanner({
        tab: "upi",
        autoRun: true,
        upiString: upiString || SAMPLE_UPI_PAYLOAD,
        upiSurroundingText: upiContext || SAMPLE_UPI_CONTEXT,
      });
    } else if (activeTab === "apk") {
      onPasteToScanner({
        tab: "apk",
        autoRun: true,
        apkFileName: apkName || SAMPLE_APK_NAME,
        apkPermissions: apkPerms,
      });
    } else if (activeTab === "digital_arrest") {
      onPasteToScanner({
        tab: "call",
        autoRun: true,
        callCallerId: callCallerId || SAMPLE_CALLER_ID,
        callTranscript: callTranscript || SAMPLE_CALL_TRANSCRIPT,
      });
    } else {
      onPasteToScanner({
        tab: "sms",
        autoRun: true,
        smsSender: "Device Dialer / SMS",
        smsMessage: mmiInput || SAMPLE_MMI_INPUT,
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
  const isSafe = Boolean(currentResult && currentResult.threatLevel === "safe" && riskScore < 35);
  const isWarning = Boolean(
    currentResult &&
      !isSafe &&
      (currentResult.threatLevel === "warning" ||
        currentResult.threatLevel === "suspicious" ||
        riskScore < 70)
  );

  // Dynamic XAI bars derived from evaluated result
  const urgencyMetric = !isEvaluated
    ? 0
    : currentResult?.type === "sms"
    ? currentResult.urgency_score ?? riskScore
    : isSafe
    ? 12
    : Math.min(99, Math.round(riskScore * 0.96));
  const intentMetric = !isEvaluated
    ? 0
    : isSafe
    ? 8
    : Math.min(99, Math.round(riskScore * 1.02));
  const permMetric = !isEvaluated
    ? 0
    : currentResult?.type === "apk"
    ? Math.min(99, Math.max(15, apkPerms.length * 16))
    : isSafe
    ? 10
    : Math.min(95, Math.round(riskScore * 0.85));

  return (
    <div className="space-y-6">
      {/* Top Segmented Tab Bar */}
      <div className="enterprise-card p-1.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-1.5">
          {SCENARIOS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const tabRes = resultsByTab[tab.id];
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
                    {tabRes ? `${tabRes.riskScore}/100` : tab.severity}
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
          {/* Left Column (7 cols): Interactive Attack Payload Workspace & XAI Analysis */}
          <div className="xl:col-span-7 space-y-5">
            <div className="enterprise-card p-6 space-y-5">
              {/* Header + Run Interception Test */}
              <div className="flex flex-col gap-3.5 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#FFF1F2] dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-300 border border-[#FECDD3] dark:border-rose-500/25">
                        {scenario.severity} VECTOR
                      </span>
                      <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                        Interactive Lab #{SCENARIOS.findIndex((s) => s.id === activeTab) + 1}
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
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Run Interception Test</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Interactive Toolbar: Paste from Clipboard, Clear, Load Sample, Copy Payload, Test in Scanner */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:border-[#4F46E5] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold transition-colors"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
                    <span>Paste from Clipboard</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearTab}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:border-[#BE123C] text-[#475569] dark:text-[#94A3B8] hover:text-[#BE123C] text-xs font-semibold transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:border-[#4F46E5] text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-indigo-300 text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
                    <span>Load Sample</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.04] hover:border-[#4F46E5] text-[#475569] dark:text-[#94A3B8] text-xs font-semibold transition-colors"
                  >
                    {copiedTab === activeTab ? (
                      <Check className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedTab === activeTab ? "Copied" : "Copy Payload"}</span>
                  </button>

                  {onPasteToScanner && (
                    <button
                      type="button"
                      onClick={handlePasteToScanner}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-[#EEF2FF] dark:bg-[#4F46E5]/15 hover:bg-indigo-100/80 dark:hover:bg-[#4F46E5]/25 text-[#4F46E5] dark:text-indigo-300 text-xs font-bold transition-colors ml-auto"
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

              {/* TAB 1: Editable SMS / Smishing Inputs */}
              {activeTab === "electricity" && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
                      Sender ID / Phone Number
                    </label>
                    <input
                      type="text"
                      value={smsSender}
                      onChange={(e) => setSmsSender(e.target.value)}
                      placeholder="e.g. +91 9876543210 or AD-BESCOM"
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
                      SMS Message Content (Editable — Type or Paste Any SMS)
                    </label>
                    <textarea
                      rows={4}
                      value={smsMessage}
                      onChange={(e) => setSmsMessage(e.target.value)}
                      placeholder="Paste any suspicious SMS or WhatsApp message here..."
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] resize-y"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Upload QR Image / Scan QR + Editable UPI URI & Chat Lure */}
              {activeTab === "upi" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                    {/* QR Image Upload Dropzone */}
                    <div
                      onClick={() => qrInputRef.current?.click()}
                      className="sm:col-span-5 border-2 border-dashed border-[#CBD5E1] dark:border-white/[0.14] hover:border-[#4F46E5] rounded-xl p-3 text-center cursor-pointer bg-[#F8FAFC] dark:bg-white/[0.02] hover:bg-[#EEF2FF]/40 flex flex-col items-center justify-center gap-1.5 transition-colors"
                    >
                      <input
                        ref={qrInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleQrFileSelected(e.target.files?.[0])}
                      />
                      <input
                        ref={qrCameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handleQrFileSelected(e.target.files?.[0])}
                      />
                      {upiQrPreview ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={upiQrPreview}
                            alt="Uploaded QR"
                            className="w-20 h-20 object-contain rounded-lg border border-[#E2E8F0] dark:border-white/[0.08] bg-white"
                          />
                          <span className="text-[10px] font-mono text-[#4F46E5] dark:text-indigo-300 truncate max-w-full">
                            {upiQrName}
                          </span>
                        </>
                      ) : (
                        <>
                          <QrCode className="w-8 h-8 text-[#4F46E5] dark:text-indigo-400" />
                          <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            Upload QR Image
                          </span>
                          <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                            Auto-decodes QR via BarcodeDetector
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          qrCameraInputRef.current?.click();
                        }}
                        className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] text-[10px] font-semibold text-[#475569] dark:text-[#94A3B8] hover:border-[#4F46E5]"
                      >
                        <Camera className="w-3 h-3" />
                        <span>Camera Scan</span>
                      </button>
                    </div>

                    {/* Editable URI & Lure Context */}
                    <div className="sm:col-span-7 space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1">
                          UPI URI / Payment Link
                        </label>
                        <input
                          type="text"
                          value={upiString}
                          onChange={(e) => setUpiString(e.target.value)}
                          placeholder="upi://pay?pa=merchant@ybl&pn=Name&am=500&cu=INR"
                          className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1">
                          Chat / Lure Context
                        </label>
                        <textarea
                          rows={2}
                          value={upiContext}
                          onChange={(e) => setUpiContext(e.target.value)}
                          placeholder="What did the sender promise? e.g. 'Scan to receive cashback'"
                          className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3 text-xs text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Upload .apk + Editable APK Name/URL + Permission Checkboxes */}
              {activeTab === "apk" && (
                <div className="space-y-4">
                  <div
                    onClick={() => apkInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleApkFileSelected(e.dataTransfer.files?.[0]);
                    }}
                    className="border-2 border-dashed border-[#CBD5E1] dark:border-white/[0.14] hover:border-[#4F46E5] rounded-xl p-4 text-center cursor-pointer bg-[#F8FAFC] dark:bg-white/[0.02] hover:bg-[#EEF2FF]/40 transition-colors flex flex-col items-center justify-center gap-1"
                  >
                    <input
                      ref={apkInputRef}
                      type="file"
                      accept=".apk,.zip,application/vnd.android.package-archive"
                      className="hidden"
                      onChange={(e) => handleApkFileSelected(e.target.files?.[0])}
                    />
                    <Upload className="w-5 h-5 text-[#4F46E5] dark:text-indigo-400" />
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {apkFileSize
                        ? `Uploaded: ${apkName} (${formatFileSize(apkFileSize)})`
                        : "Drag & drop an .apk file, or click to upload"}
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Accepts .apk / .zip packages or test custom permissions below
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
                      APK Package Name / Download URL
                    </label>
                    <input
                      type="text"
                      value={apkName}
                      onChange={(e) => setApkName(e.target.value)}
                      placeholder="e.g. SBI_Reward_Points.apk or https://..."
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
                        Interactive Manifest Permissions ({apkPerms.length} Selected)
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {APK_PERMISSION_OPTIONS.map((perm) => {
                        const checked = apkPerms.includes(perm.id);
                        return (
                          <button
                            key={perm.id}
                            type="button"
                            onClick={() =>
                              setApkPerms((prev) =>
                                prev.includes(perm.id)
                                  ? prev.filter((p) => p !== perm.id)
                                  : [...prev, perm.id]
                              )
                            }
                            className={`p-2 rounded-lg border text-left flex items-start gap-2 transition-colors ${
                              checked
                                ? "bg-[#FFF1F2] dark:bg-rose-500/15 border-[#FECDD3] dark:border-rose-500/30 text-[#0F172A] dark:text-[#F8FAFC]"
                                : "bg-[#FFFFFF] dark:bg-[#131A2A] border-[#E2E8F0] dark:border-white/[0.08] text-[#64748B] dark:text-[#94A3B8]"
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[#BE123C] dark:text-rose-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-mono font-bold truncate">{perm.label}</div>
                              <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] leading-tight">
                                {perm.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Editable Caller ID + Call Transcript + Mic + Evidence Upload */}
              {activeTab === "digital_arrest" && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider block mb-1.5">
                      Caller Number / Claimed Agency
                    </label>
                    <input
                      type="text"
                      value={callCallerId}
                      onChange={(e) => setCallCallerId(e.target.value)}
                      placeholder="e.g. Inspector Sharma - CBI Cyber Cell or +91 ..."
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19]"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
                        Call Transcript / Spoken Threat
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleListening}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                            isListening
                              ? "bg-[#BE123C] border-[#BE123C] text-white animate-pulse"
                              : "bg-[#FFFFFF] dark:bg-white/[0.04] border-[#E2E8F0] dark:border-white/[0.08] text-[#4F46E5] dark:text-indigo-300"
                          }`}
                        >
                          {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                          <span>{isListening ? "Stop Mic" : "Speak Transcript"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => callFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-white/[0.04] text-[#475569] dark:text-[#94A3B8] hover:border-[#4F46E5]"
                        >
                          <FileAudio className="w-3 h-3 text-[#4F46E5] dark:text-indigo-400" />
                          <span>Attach Audio/Screenshot</span>
                        </button>
                        <input
                          ref={callFileInputRef}
                          type="file"
                          accept="audio/*,image/*"
                          className="hidden"
                          onChange={(e) => handleCallEvidenceSelected(e.target.files?.[0])}
                        />
                      </div>
                    </div>

                    <textarea
                      rows={4}
                      value={callTranscript}
                      onChange={(e) => setCallTranscript(e.target.value)}
                      placeholder="Paste or speak what the caller said..."
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] resize-y"
                    />

                    {callEvidenceName && (
                      <div className="mt-2 px-3 py-1.5 rounded-lg bg-[#EEF2FF] dark:bg-[#4F46E5]/15 border border-indigo-200 dark:border-indigo-500/30 text-[11px] font-mono text-[#4F46E5] dark:text-indigo-300 flex items-center justify-between">
                        <span>
                          Attached: {callEvidenceName}
                          {callEvidenceSize ? ` (${formatFileSize(callEvidenceSize)})` : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCallEvidenceName(null);
                            setCallEvidenceSize(null);
                          }}
                          className="hover:underline font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: Editable Dialer / USSD Code Input + Golden Hour Recovery */}
              {activeTab === "mmi" && (
                <div className="space-y-3.5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
                        Dialer / USSD Code or Message Input
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "*401* Trap", val: "*401*9820112233#" },
                          { label: "*21* Forward", val: "*21*9876543210#" },
                          { label: "*#06# (Safe)", val: "*#06#" },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setMmiInput(preset.val)}
                            className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[10px] font-mono font-bold text-[#475569] dark:text-[#94A3B8]"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={mmiInput}
                      onChange={(e) => setMmiInput(e.target.value)}
                      placeholder="Type or paste any USSD/MMI code (*401*...#, *21*...#, *61*...#, *#06#) or forwarding SMS..."
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl p-3.5 text-xs sm:text-sm font-mono text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-[#FFFFFF] dark:focus:bg-[#0B0F19] resize-y"
                    />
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

            {/* Dynamic Risk Score Card + XAI Breakdown + Regional Warning Preview */}
            <div className="enterprise-card p-6 space-y-5">
              {/* Verdict Banner */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  !isEvaluated
                    ? "bg-[#F8FAFC] dark:bg-white/[0.03] border-[#E2E8F0] dark:border-white/[0.08]"
                    : isSafe
                    ? "bg-[#ECFDF5] dark:bg-emerald-500/12 border-[#A7F3D0] dark:border-emerald-500/25"
                    : isWarning
                    ? "bg-[#FFFBEB] dark:bg-amber-500/12 border-[#FDE68A] dark:border-amber-500/25"
                    : "bg-[#FFF1F2] dark:bg-rose-500/12 border-[#FECDD3] dark:border-rose-500/25"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {!isEvaluated ? (
                    <Cpu className="w-5 h-5 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                  ) : isSafe ? (
                    <ShieldCheck className="w-5 h-5 text-[#047857] dark:text-emerald-400 shrink-0" />
                  ) : isWarning ? (
                    <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-amber-400 shrink-0" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-[#BE123C] dark:text-rose-400 shrink-0" />
                  )}
                  <div>
                    <div
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        !isEvaluated
                          ? "text-[#0F172A] dark:text-[#F8FAFC]"
                          : isSafe
                          ? "text-[#047857] dark:text-emerald-300"
                          : isWarning
                          ? "text-[#B45309] dark:text-amber-300"
                          : "text-[#BE123C] dark:text-rose-300"
                      }`}
                    >
                      {!isEvaluated
                        ? "VERDICT: READY FOR INTERCEPTION TEST"
                        : isSafe
                        ? "VERDICT: SAFE INPUT VERIFIED"
                        : isWarning
                        ? "VERDICT: SUSPICIOUS ACTIVITY"
                        : "VERDICT: CRITICAL THREAT BLOCKED"}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      {isEvaluated
                        ? (currentResult as any).recommended_action ||
                          (currentResult as any).action_directive ||
                          "ANALYSIS_COMPLETE"
                        : "Edit any field or upload a file, then click 'Run Interception Test'."}
                    </div>
                  </div>
                </div>

                {isEvaluated && (
                  <span
                    className={`px-2.5 py-1 rounded-md bg-[#FFFFFF] dark:bg-[#131A2A] border font-mono text-xs font-bold shrink-0 ${
                      isSafe
                        ? "border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300"
                        : isWarning
                        ? "border-[#FDE68A] dark:border-amber-500/30 text-[#B45309] dark:text-amber-300"
                        : "border-[#FECDD3] dark:border-rose-500/30 text-[#BE123C] dark:text-rose-300"
                    }`}
                  >
                    SCORE: {riskScore}/100
                  </span>
                )}
              </div>

              {/* Parsed UPI Details Strip when UPI evaluated */}
              {isEvaluated && currentResult?.type === "upi" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08] text-xs">
                  <div>
                    <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase">
                      Payee (pa)
                    </span>
                    <div className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {currentResult.payee_address}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase">
                      Merchant (pn)
                    </span>
                    <div className="font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {currentResult.payee_name || "Merchant"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase">
                      Debit Amount (am)
                    </span>
                    <div className="font-mono font-bold text-[#BE123C] dark:text-rose-400">
                      {currentResult.amount || "Not Specified"}
                    </div>
                  </div>
                </div>
              )}

              {/* Circular Risk Gauge + Explainable AI Breakdown Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl bg-[#F8FAFC] dark:bg-white/[0.03] border border-[#E2E8F0] dark:border-white/[0.08]">
                  <ThreatRing
                    score={isEvaluated ? riskScore : 0}
                    color={
                      !isEvaluated
                        ? "#4F46E5"
                        : isSafe
                        ? "#047857"
                        : isWarning
                        ? "#B45309"
                        : "#BE123C"
                    }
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
                      value: urgencyMetric,
                      color: isSafe ? "bg-[#047857]" : "bg-amber-500",
                    },
                    {
                      label: "Intent Mismatch",
                      value: intentMetric,
                      color: isSafe ? "bg-[#047857]" : "bg-[#BE123C]",
                    },
                    {
                      label: "Permission Risk",
                      value: permMetric,
                      color: isSafe ? "bg-[#047857]" : "bg-[#4F46E5]",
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
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          className={`h-full rounded-full ${bar.color}`}
                        />
                      </div>
                    </div>
                  ))}

                  {isEvaluated &&
                    (currentResult as any).xai_breakdown &&
                    (currentResult as any).xai_breakdown.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {(currentResult as any).xai_breakdown
                          .slice(0, 3)
                          .map((f: any, idx: number) => (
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
                    toast.success(
                      `Executed & verified: ${recoveryModal.code || recoveryModal.title}`
                    );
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
