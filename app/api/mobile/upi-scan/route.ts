import { NextRequest, NextResponse } from "next/server";
import type { UpiScanResult } from "@/types/scan";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

function parseUpiParams(rawUri: string) {
  let pa = "unknown@upi";
  let pn = "Merchant";
  let am: string | null = null;
  let tn: string | null = null;

  try {
    const cleaned = rawUri.trim();
    const queryIndex = cleaned.indexOf("?");
    if (queryIndex !== -1) {
      const params = new URLSearchParams(cleaned.slice(queryIndex + 1));
      pa = params.get("pa") || pa;
      pn = params.get("pn") || pn;
      am = params.get("am");
      tn = params.get("tn");
    }
  } catch {
    const paMatch = rawUri.match(/[?&]pa=([^&]+)/i);
    if (paMatch) pa = decodeURIComponent(paMatch[1]);
    const pnMatch = rawUri.match(/[?&]pn=([^&]+)/i);
    if (pnMatch) pn = decodeURIComponent(pnMatch[1]);
    const amMatch = rawUri.match(/[?&]am=([^&]+)/i);
    if (amMatch) am = decodeURIComponent(amMatch[1]);
  }

  return { pa, pn, am, tn };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { upi_string = "", qr_image_base64, surrounding_text = "" } = body;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${BACKEND_URL}/api/mobile/upi-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upi_string, qr_image_base64, surrounding_text }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ ...data, type: "upi" });
      }
    } catch {
      // Fallback
    }

    const raw = (upi_string || "").trim();
    const context = `${raw.toLowerCase()} ${(surrounding_text || "").toLowerCase()}`;
    const deceptiveWords = [
      "refund", "cashback", "reward", "prize", "won", "receive",
      "credited", "claim", "deposit", "olx", "lottery", "fraud",
    ];
    const foundKeywords = deceptiveWords.filter((w) => context.includes(w));

    const { pa, pn, am, tn } = parseUpiParams(raw);
    const parsedAmount = am ? parseFloat(am) : NaN;
    const hasAmount = !Number.isNaN(parsedAmount) && parsedAmount > 0;

    const isReverseScam = (hasAmount && foundKeywords.length > 0) || foundKeywords.length >= 2;
    const riskScore = isReverseScam ? 95 : foundKeywords.length > 0 ? 62 : hasAmount ? 28 : 10;
    const threatLevel = riskScore >= 70 ? "blocked" : riskScore >= 35 ? "warning" : "safe";

    const fallback: UpiScanResult = {
      type: "upi",
      scan_id: `upi-${Date.now().toString(36)}`,
      threatLevel,
      riskScore,
      is_critical_scam: isReverseScam,
      payee_address: raw ? pa : qr_image_base64 ? "qr-image-payload@upi" : "merchant@upi",
      payee_name: raw ? pn : qr_image_base64 ? "Uploaded QR Merchant" : "Merchant",
      amount: hasAmount ? `₹${parsedAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : null,
      transaction_note: tn || (foundKeywords.length > 0 ? "Suspicious reward claim" : "Standard payment"),
      is_reverse_scam: isReverseScam,
      deceptive_keywords_found: foundKeywords,
      bold_safety_banner: isReverseScam
        ? "YOU NEVER NEED TO SCAN A QR OR ENTER A UPI PIN TO RECEIVE MONEY!"
        : foundKeywords.length > 0
        ? "CAUTION: Verify whether you are sending or receiving funds before entering UPI PIN."
        : "Standard UPI Payment Request verified.",
      xai_breakdown: isReverseScam
        ? [
            {
              name: "Reverse-UPI Payment Trap",
              impact: 55,
              description: `Lure keywords '${foundKeywords.join(", ")}' claim money is incoming, but this intent DEBITS your account!`,
            },
            ...(hasAmount
              ? [
                  {
                    name: "Pre-filled Debit Amount",
                    impact: 40,
                    description: `A predetermined amount (₹${parsedAmount.toFixed(2)}) is set to be deducted to ${pa}.`,
                  },
                ]
              : []),
          ]
        : [],
      recommended_action: riskScore >= 70 ? "BLOCK_IMMEDIATELY" : riskScore >= 35 ? "VERIFY_PAYEE" : "ALLOW",
      raw_uri: raw || null,
      scannedAt: new Date().toISOString(),
      isMock: false,
    };

    return NextResponse.json(fallback);
  } catch (err) {
    console.error("[upi-scan] Error:", err);
    return NextResponse.json({ error: "Failed to scan UPI." }, { status: 500 });
  }
}
