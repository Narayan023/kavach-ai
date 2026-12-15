import { NextRequest, NextResponse } from "next/server";
import type { CallScanResult } from "@/types/scan";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transcript, caller_claimed_id, call_duration_seconds = 0 } = body;

    if (!transcript) {
      return NextResponse.json({ error: "Transcript is required." }, { status: 400 });
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${BACKEND_URL}/api/mobile/call-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, caller_claimed_id, call_duration_seconds }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ ...data, type: "call" });
      }
    } catch {
      // Fallback
    }

    const t = `${transcript} ${caller_claimed_id || ""}`.toLowerCase();
    const digitalArrestKeywords = [
      "digital arrest", "cbi", "narcotics", "customs", "police", "skype",
      "parcel", "mdma", "warrant", "aadhaar", "money laundering", "rbi", "ed", "ncb",
    ];
    const matchedDA = digitalArrestKeywords.filter((k) => t.includes(k));
    const isRemoteAccess = ["anydesk", "rustdesk", "teamviewer", "quicksupport", "9 digit", "9-digit"].some((k) =>
      t.includes(k)
    );
    const isOtpVishing = ["otp", "verification code", "cvv", "pin", "transfer", "audit clearance"].some((k) =>
      t.includes(k)
    );

    let riskScore = 10;
    let scam_category = "SAFE";
    let emergency_banner: string | null = null;
    let directive = "Call transcript appears safe.";
    const xai_breakdown: any[] = [];
    const coercion_tactics: string[] = [];

    if (matchedDA.length >= 2) {
      riskScore = 96;
      scam_category = "DIGITAL_ARREST";
      emergency_banner =
        "FAKE DIGITAL ARREST SCAM: Indian Police/CBI/Customs NEVER conduct arrests or ask for money over WhatsApp/Skype video calls! HANG UP IMMEDIATELY!";
      directive = "HANG UP IMMEDIATELY AND DIAL 1930 (CYBER CRIME HELPLINE)";
      coercion_tactics.push("Fake Digital Arrest", "Authority Impersonation");
      xai_breakdown.push({
        name: "Law Enforcement Coercion",
        impact: 60,
        description: `Caller claims authority (${matchedDA.slice(0, 3).join(", ")}) to induce fear and compel immediate money transfer.`,
      });
    } else if (isRemoteAccess) {
      riskScore = 88;
      scam_category = "REMOTE_ACCESS";
      emergency_banner =
        "REMOTE ACCESS SCAM: Never install AnyDesk/TeamViewer or share screen-control codes with callers.";
      directive = "CLOSE REMOTE ACCESS SOFTWARE AND HANG UP IMMEDIATELY";
      coercion_tactics.push("Remote Access Solicitation");
      xai_breakdown.push({
        name: "Remote Screen-Share Solicitation",
        impact: 50,
        description: "Caller requests remote desktop access to hijack banking apps on your device.",
      });
    } else if (isOtpVishing) {
      riskScore = 78;
      scam_category = "OTP_FINANCIAL";
      emergency_banner =
        "OTP HARVESTING ALERT: Banks never ask customers to read OTPs or transfer balances for verification.";
      directive = "DO NOT SHARE OTP OR TRANSFER FUNDS — HANG UP";
      coercion_tactics.push("Urgent Credential / OTP Extraction");
      xai_breakdown.push({
        name: "OTP / Fund Transfer Solicitation",
        impact: 45,
        description: "Transcript pressures the victim to disclose sensitive banking codes or move money.",
      });
    }

    const threatLevel = riskScore >= 70 ? "blocked" : riskScore >= 35 ? "warning" : "safe";

    const fallback: CallScanResult = {
      type: "call",
      scan_id: `call-${Date.now().toString(36)}`,
      threatLevel,
      riskScore,
      scam_category,
      emergency_banner,
      coercion_tactics,
      flagged_keywords: matchedDA,
      action_directive: directive,
      xai_breakdown,
      scannedAt: new Date().toISOString(),
      isMock: false,
    };

    return NextResponse.json(fallback);
  } catch (err) {
    console.error("[call-scan] Error:", err);
    return NextResponse.json({ error: "Failed to scan call transcript." }, { status: 500 });
  }
}
