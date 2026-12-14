// ─── Frontend API Client for Kavach AI Mobile Security Platform ────────────

import axios, { AxiosError } from "axios";
import type {
  UrlScanResult,
  ImageScanResult,
  SmsScanResult,
  UpiScanResult,
  ApkScanResult,
  CallScanResult
} from "@/types/scan";

const api = axios.create({
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

export async function scanUrl(url: string): Promise<UrlScanResult> {
  const { data } = await api.post<UrlScanResult>("/api/scan-url", { url });
  return data;
}

export async function scanImage(file: File): Promise<ImageScanResult> {
  const formData = new FormData();
  formData.append("image", file);

  const { data } = await axios.post<ImageScanResult>("/api/scan-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60_000,
  });

  return data;
}

export async function scanSms(sender_id: string, message_text: string): Promise<SmsScanResult> {
  const { data } = await api.post<SmsScanResult>("/api/mobile/sms-scan", {
    sender_id,
    message_text,
    source: "sms"
  });
  return { ...data, type: "sms" };
}

export async function scanUpi(payload: {
  upi_string?: string;
  qr_image_base64?: string;
  surrounding_text?: string;
}): Promise<UpiScanResult> {
  const { data } = await api.post<UpiScanResult>("/api/mobile/upi-scan", payload);
  return { ...data, type: "upi" };
}

export async function scanApk(payload: {
  file_name?: string;
  permissions?: string[];
  file_size_bytes?: number;
}): Promise<ApkScanResult> {
  const { data } = await api.post<ApkScanResult>("/api/mobile/apk-scan", payload);
  return { ...data, type: "apk" };
}

export async function scanCall(payload: {
  transcript: string;
  caller_claimed_id?: string;
  call_duration_seconds?: number;
}): Promise<CallScanResult> {
  const { data } = await api.post<CallScanResult>("/api/mobile/call-scan", payload);
  return { ...data, type: "call" };
}

// ─── PWA Auto-Guardian & Bug Bounty Hub API Client ────────────────────────────
export async function sweepFiles(files?: any[]): Promise<any> {
  const { data } = await api.post("/api/guardian/file-sweep", { files });
  return data;
}

export async function cleanJunk(file_paths?: string[]): Promise<any> {
  const { data } = await api.post("/api/guardian/clean-junk", { file_paths, clean_all_junk: true });
  return data;
}

export async function auditApps(custom_manifest?: string, app_name?: string, package_id?: string): Promise<any> {
  const { data } = await api.post("/api/guardian/app-audit", {
    custom_manifest,
    app_name,
    package_id
  });
  return data;
}

export async function getBugReports(): Promise<any> {
  const { data } = await api.get("/api/guardian/reports");
  return data;
}

export async function createBugReport(report: any): Promise<any> {
  const { data } = await api.post("/api/guardian/report-bug", report);
  return data;
}

export async function dispatchBugReport(report_id: string, method: string = "WEBHOOK", developer_email?: string): Promise<any> {
  const { data } = await api.post("/api/guardian/dispatch-report", {
    report_id,
    method,
    developer_email
  });
  return data;
}

export function getAxiosErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    if (err.response?.data?.error) return err.response.data.error as string;
    if (err.response?.data?.detail) return err.response.data.detail as string;
    if (err.response?.status === 413) return "File too large for upload.";
    if (err.code === "ECONNABORTED") return "Request timed out. The scan API took too long to respond.";
    if (!err.response) return "Network error. Please check your connection to the Kavach AI server.";
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred.";
}
