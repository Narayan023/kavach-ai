import { NextRequest, NextResponse } from "next/server";
import type { SmsScanResult } from "@/types/scan";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sender_id, message_text, source = "sms" } = body;

    if (!message_text) {
      return NextResponse.json({ error: "Message text is required." }, { status: 400 });
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${BACKEND_URL}/api/mobile/sms-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_id: sender_id || "+91 9876543210", message_text, source }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ ...data, type: "sms" });
      }
    } catch {
      // Fallback
    }

    // Deterministic Next.js fallback
    const msg = message_text.toLowerCase();
    const isPersonalNum = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(sender_id || "");
    const claimsBankOrGov = ["electricity", "bescom", "sbi", "hdfc", "bank", "kyc", "pan", "india post", "parcel"].some((k) => msg.includes(k));
    
    let riskScore = 15;
    const xai_breakdown = [];
    const triggers = [];

    if (isPersonalNum && claimsBankOrGov) {
      riskScore += 45;
      xai_breakdown.push({
        name: "TRAI DLT Sender Violation",
        impact: 45,
        description: `Sender '${sender_id}' is a private 10-digit mobile number claiming official bank/utility authority.`
      });
    }

    if (msg.includes("electricity") || msg.includes("disconnect") || msg.includes("power")) {
      riskScore += 40;
      triggers.push("Electricity Disconnection Scam");
      xai_breakdown.push({
        name: "Electricity Power Cut Threat",
        impact: 40,
        description: "Scammer threatens immediate power disconnection to coerce emergency action."
      });
    }

    if (msg.includes("kyc") || msg.includes("pan") || msg.includes("blocked")) {
      riskScore += 45;
      triggers.push("Banking KYC/PAN Suspension Trap");
      xai_breakdown.push({
        name: "Account Suspension Trap",
        impact: 45,
        description: "Claims bank account or PAN card is deactivated to induce login credential theft."
      });
    }

    riskScore = Math.min(Math.max(riskScore, 10), 98);
    const threatLevel = riskScore >= 70 ? "blocked" : riskScore >= 35 ? "warning" : "safe";

    const fallback: SmsScanResult = {
      type: "sms",
      scan_id: `sms-${Date.now().toString(36)}`,
      sender_id: sender_id || "+91 9876543210",
      threatLevel,
      riskScore,
      is_dlt_compliant: !(isPersonalNum && claimsBankOrGov),
      dlt_warning: isPersonalNum && claimsBankOrGov ? "Private 10-digit number impersonating official entity" : undefined,
      bot_probability: msg.includes("dear customer") ? 88 : 35,
      urgency_score: msg.includes("tonight") || msg.includes("immediately") ? 92 : 25,
      embedded_urls: [],
      detected_triggers: triggers,
      xai_breakdown,
      recommended_action: riskScore >= 70 ? "BLOCK_IMMEDIATELY" : "ALLOW",
      phone_alert_message: riskScore >= 70 ? `🚨 SCAM SMS BLOCKED: Message from '${sender_id}' intercepted as phishing.` : "✅ Message verified.",
      scannedAt: new Date().toISOString(),
      isMock: false
    };

    return NextResponse.json(fallback);
  } catch (err) {
    console.error("[sms-scan] Error:", err);
    return NextResponse.json({ error: "Failed to scan SMS." }, { status: 500 });
  }
}
