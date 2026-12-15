// ─── Shared types for PhishGuard Mobile & Phone Security Platform ─────────

export type ThreatLevel = "safe" | "suspicious" | "malicious" | "blocked" | "warning" | "unknown";

export type ThreatType =
  | "PHISHING"
  | "MALWARE"
  | "SOCIAL_ENGINEERING"
  | "UNWANTED_SOFTWARE"
  | "POTENTIALLY_HARMFUL_APPLICATION"
  | "AI_GENERATED"
  | "DEEPFAKE"
  | "CLEAN"
  | "REVERSE_UPI_SCAM"
  | "SPYWARE_TROJAN"
  | "DIGITAL_ARREST_VISHING"
  | "BRAND_SPOOFING"
  | "UNKNOWN";

export interface XaiFactor {
  name: string;
  impact: number;
  description: string;
}

export interface UrlScanResult {
  type: "url";
  url: string;
  threatLevel: ThreatLevel;
  riskScore: number; // 0–100
  threatTypes: ThreatType[];
  sources: string[];
  recommendedAction?: string;
  indicators?: string[];
  xai_breakdown?: XaiFactor[];
  details?: {
    domain?: string;
    entropy?: number;
    targetBrand?: string | null;
    homoglyphDetected?: boolean;
    googleSafeBrowsing?: {
      matched: boolean;
      threats: string[];
    };
    virusTotal?: {
      positives: number;
      total: number;
      permalink?: string;
    };
  };
  scannedAt: string;
  isMock?: boolean;
}

export interface ImageScanResult {
  type: "image";
  fileName: string;
  fileSize: number;
  threatLevel: ThreatLevel;
  riskScore: number; // 0–100
  threatTypes: ThreatType[];
  recommendedAction?: string;
  indicators?: string[];
  xai_breakdown?: XaiFactor[];
  details: {
    aiGeneratedScore: number; // 0–1 probability
    deepfakeScore: number;    // 0–1 probability
    nsfw?: number;
    ocrDetectedText?: string;
    rawClasses?: Array<{ class: string; score: number }>;
  };
  scannedAt: string;
  isMock?: boolean;
}

export interface SmsScanResult {
  type: "sms";
  scan_id: string;
  sender_id: string;
  threatLevel: ThreatLevel;
  riskScore: number;
  is_dlt_compliant: boolean;
  dlt_warning?: string | null;
  bot_probability: number; // 0–100
  urgency_score: number;   // 0–100
  embedded_urls: any[];
  detected_triggers: string[];
  xai_breakdown: XaiFactor[];
  recommended_action: string;
  phone_alert_message: string;
  scannedAt: string;
  isMock?: boolean;
}

export interface UpiScanResult {
  type: "upi";
  scan_id: string;
  threatLevel: ThreatLevel;
  riskScore: number;
  is_critical_scam: boolean;
  payee_address: string;
  payee_name?: string | null;
  amount?: string | null;
  transaction_note?: string | null;
  is_reverse_scam: boolean;
  deceptive_keywords_found: string[];
  bold_safety_banner: string;
  xai_breakdown: XaiFactor[];
  recommended_action: string;
  raw_uri?: string | null;
  scannedAt: string;
  isMock?: boolean;
}

export interface ApkScanResult {
  type: "apk";
  scan_id: string;
  file_name: string;
  threatLevel: ThreatLevel;
  riskScore: number;
  lethal_combinations_detected: string[];
  steal_capabilities: string[];
  flagged_permissions: string[];
  is_banking_trojan: boolean;
  is_screen_overlay_risk: boolean;
  xai_breakdown: XaiFactor[];
  recommended_action: string;
  phone_block_banner: string;
  scannedAt: string;
  isMock?: boolean;
}

export interface CallScanResult {
  type: "call";
  scan_id: string;
  threatLevel: ThreatLevel;
  riskScore: number;
  scam_category: string; // "DIGITAL_ARREST", "REMOTE_ACCESS", "OTP_FINANCIAL", "SAFE"
  emergency_banner?: string | null;
  coercion_tactics: string[];
  flagged_keywords: string[];
  action_directive: string;
  xai_breakdown: XaiFactor[];
  scannedAt: string;
  isMock?: boolean;
}

// ─── PWA Auto-Guardian & Bug Bounty Hub Types ────────────────────────────────
export interface DetectedBug {
  bug_id: string;
  cwe_id: string;
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  cvss_score: number;
  owasp_category: string;
  line_highlight?: string;
  vulnerability_description: string;
  reproduction_steps: string;
  vulnerable_code: string;
  patched_code: string;
  patch_explanation: string;
}

export interface AuditedApp {
  package_id: string;
  app_name: string;
  app_version: string;
  category: string;
  icon_color: string;
  security_score: number;
  status: "SECURE" | "WARNING" | "VULNERABLE";
  storage_junk_mb: number;
  bugs_count: number;
  detected_bugs: DetectedBug[];
  audited_at: string;
}

export interface SuspiciousFileItem {
  name: string;
  path: string;
  size_bytes: number;
  size_formatted: string;
  entropy: number;
  risk_score: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  indicators: string[];
  recommended_action: string;
  quarantine_status: string;
}

export interface JunkFileItem {
  name: string;
  path: string;
  size_bytes: number;
  size_formatted: string;
  category: string;
  entropy: number;
  safe_to_delete: boolean;
}

export interface CleanFileItem {
  name: string;
  path: string;
  size_bytes: number;
  size_formatted: string;
  status: string;
}

export interface BugReportItem {
  id?: string;
  report_id: string;
  created_at: string;
  app_name: string;
  app_version: string;
  package_id: string;
  bug_id: string;
  cwe_id: string;
  title: string;
  severity: string;
  cvss_score: number;
  vulnerability_description: string;
  reproduction_steps: string;
  vulnerable_code: string;
  patched_code: string;
  patch_explanation: string;
  developer_email: string;
  status: "PENDING_DISCLOSURE" | "SENT_TO_DEVELOPER" | "PATCH_VERIFIED";
  dispatched_at?: string | null;
  dispatch_method?: string | null;
  dispatch_receipt?: string | null;
  notes?: string;
}

export interface GuardianScanResult {
  type: "guardian";
  scan_id: string;
  threatLevel: ThreatLevel;
  riskScore: number;
  reclaimable_mb: number;
  suspicious_files_count: number;
  vulnerable_apps_count: number;
  active_reminder_interval?: string;
  summary_message: string;
  phone_notification_title: string;
  phone_notification_body: string;
  xai_breakdown?: XaiFactor[];
  scannedAt: string;
  isMock?: boolean;
}

export type ScanResult =
  | UrlScanResult
  | ImageScanResult
  | SmsScanResult
  | UpiScanResult
  | ApkScanResult
  | CallScanResult
  | GuardianScanResult;

export type ScanStatus = "idle" | "scanning" | "complete" | "error";
export type ScanTab = "url" | "image" | "sms" | "upi" | "apk" | "call" | "guardian";

export interface ScannerPrefill {
  nonce: number;
  tab: ScanTab;
  autoRun?: boolean;
  url?: string;
  smsSender?: string;
  smsMessage?: string;
  upiString?: string;
  upiSurroundingText?: string;
  apkFileName?: string;
  apkPermissions?: string[];
  callCallerId?: string;
  callTranscript?: string;
}

export interface ScanError {
  message: string;
  code?: string;
}
