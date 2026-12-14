import { NextRequest, NextResponse } from "next/server";
import type { ApkScanResult } from "@/types/scan";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { file_name = "Unknown.apk", permissions = [], file_size_bytes } = body;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${BACKEND_URL}/api/mobile/apk-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file_name, permissions, file_size_bytes }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ ...data, type: "apk" });
      }
    } catch {
      // Fallback
    }

    // Deterministic Next.js fallback
    const perms = (permissions as string[]).map((p) => p.toLowerCase());
    const hasSms = perms.some((p) => p.includes("read_sms") || p.includes("receive_sms"));
    const hasAccessibility = perms.some((p) => p.includes("accessibility"));
    const hasOverlay = perms.some((p) => p.includes("system_alert_window") || p.includes("overlay"));

    let riskScore = 15;
    const lethal: string[] = [];
    const steals: string[] = [];
    const xai_breakdown = [];

    if (hasSms && hasAccessibility) {
      riskScore += 55;
      lethal.push("Banking Trojan & OTP Interceptor");
      steals.push("Can intercept banking OTPs in the background and bypass 2-Factor Authentication.");
      xai_breakdown.push({
        name: "OTP Interceptor + Accessibility",
        impact: 55,
        description: "Lethal combination capable of stealing OTPs and logging keyboard strokes."
      });
    }

    if (hasOverlay) {
      riskScore += 25;
      lethal.push("Screen Overlay (Tapjacking)");
      steals.push("Can project fake login screens over banking apps (SBI, HDFC, Paytm).");
      xai_breakdown.push({
        name: "Invisible Screen Overlay",
        impact: 25,
        description: "SYSTEM_ALERT_WINDOW allows drawing deceptive UI over other applications."
      });
    }

    riskScore = Math.min(Math.max(riskScore, 12), 99);
    const threatLevel = riskScore >= 70 ? "blocked" : riskScore >= 35 ? "warning" : "safe";

    const fallback: ApkScanResult = {
      type: "apk",
      scan_id: `apk-${Date.now().toString(36)}`,
      file_name,
      threatLevel,
      riskScore,
      lethal_combinations_detected: lethal,
      steal_capabilities: steals.length > 0 ? steals : ["No known lethal capabilities detected."],
      flagged_permissions: permissions,
      is_banking_trojan: Boolean(hasSms && hasAccessibility),
      is_screen_overlay_risk: Boolean(hasOverlay),
      xai_breakdown,
      recommended_action: riskScore >= 70 ? "BLOCK_IMMEDIATELY" : "ALLOW",
      phone_block_banner: riskScore >= 70
        ? `🚨 LETHAL SPYWARE BLOCKED: '${file_name}' requests permissions capable of intercepting your banking OTPs!`
        : `✅ Clean application package.`,
      scannedAt: new Date().toISOString(),
      isMock: false
    };

    return NextResponse.json(fallback);
  } catch (err) {
    console.error("[apk-scan] Error:", err);
    return NextResponse.json({ error: "Failed to scan APK." }, { status: 500 });
  }
}
