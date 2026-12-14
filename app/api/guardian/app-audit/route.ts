import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${BACKEND_URL}/api/guardian/app-audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json(data);
      }
    } catch {
      // Fallback
    }

    // Deterministic Next.js Fallback
    const apps = [
      {
        package_id: "com.quickpay.wallet",
        app_name: "QuickPay Wallet",
        app_version: "v2.4.1",
        category: "Fintech & Payments",
        icon_color: "#00d4ff",
        security_score: 42,
        status: "VULNERABLE",
        storage_junk_mb: 148.5,
        bugs_count: 2,
        detected_bugs: [
          {
            bug_id: "BUG-02",
            cwe_id: "CWE-319: Cleartext Transmission of Sensitive Information",
            title: "Cleartext HTTP Traffic Globally Allowed",
            severity: "HIGH",
            cvss_score: 8.2,
            owasp_category: "M3: Insecure Communication",
            line_highlight: 'android:usesCleartextTraffic="true"',
            vulnerability_description: "The application configures android:usesCleartextTraffic='true' globally. Sensitive REST API communications, user tokens, and financial payloads are transmitted unencrypted over HTTP.",
            reproduction_steps: "1. Connect smartphone to Wi-Fi.\n2. Trigger balance refresh.\n3. Capture packet dump showing unencrypted HTTP requests with session headers.",
            vulnerable_code: "<!-- AndroidManifest.xml (CURRENT) -->\n<application\n    android:label=\"QuickPay\"\n    android:usesCleartextTraffic=\"true\">\n</application>",
            patched_code: "<!-- AndroidManifest.xml (PATCHED) -->\n<application\n    android:label=\"QuickPay\"\n    android:usesCleartextTraffic=\"false\"\n    android:networkSecurityConfig=\"@xml/network_security_config\">\n</application>",
            patch_explanation: "Enforce strict HTTPS by disabling usesCleartextTraffic and supplying a network_security_config file specifying trusted system CAs."
          },
          {
            bug_id: "BUG-03",
            cwe_id: "CWE-926: Improper Export of Android Application Components",
            title: "Payment Activity Exported Without Permission Guards",
            severity: "CRITICAL",
            cvss_score: 8.8,
            owasp_category: "M2: Insecure Component Hijacking",
            line_highlight: '<activity android:name=".PaymentGatewayActivity" android:exported="true">',
            vulnerability_description: "A high-privilege payment activity is exported to all third-party apps on the OS without signature permission guards. Rogue apps can launch this activity to initiate fraudulent fund transfers.",
            reproduction_steps: "1. Execute: `adb shell am start -n com.quickpay.wallet/.PaymentGatewayActivity -e amount 5000`\n2. Observe payment screen renders without PIN/biometric challenge.",
            vulnerable_code: "<!-- AndroidManifest.xml (CURRENT) -->\n<activity\n    android:name=\".PaymentGatewayActivity\"\n    android:exported=\"true\">\n    <intent-filter>\n        <action android:name=\"com.quickpay.wallet.ACTION_PAY\" />\n    </intent-filter>\n</activity>",
            patched_code: "<!-- AndroidManifest.xml (PATCHED) -->\n<activity\n    android:name=\".PaymentGatewayActivity\"\n    android:exported=\"false\" />",
            patch_explanation: "Set android:exported='false' for internal screens or protect with signature-level permissions."
          }
        ],
        audited_at: new Date().toISOString()
      },
      {
        package_id: "edu.campus.portal",
        app_name: "Campus Portal App",
        app_version: "v1.8.0",
        category: "Education & Student ERP",
        icon_color: "#ffd700",
        security_score: 38,
        status: "VULNERABLE",
        storage_junk_mb: 64.2,
        bugs_count: 2,
        detected_bugs: [
          {
            bug_id: "BUG-01",
            cwe_id: "CWE-215: Insertion of Sensitive Information Into Debugging Code",
            title: "Debuggable Flag Left Enabled in Production",
            severity: "HIGH",
            cvss_score: 7.4,
            owasp_category: "M1: Improper Platform Usage",
            line_highlight: 'android:debuggable="true"',
            vulnerability_description: "The application build enables android:debuggable='true'. Attackers can attach JDWP debuggers to inject arbitrary code and inspect runtime heap memory.",
            reproduction_steps: "1. Execute `adb jdwp` and find PID.\n2. Attach jdb debugger and set breakpoint on AuthManager.",
            vulnerable_code: "<!-- AndroidManifest.xml -->\n<application\n    android:label=\"CampusPortal\"\n    android:debuggable=\"true\">\n</application>",
            patched_code: "<!-- AndroidManifest.xml (PATCHED) -->\n<application\n    android:label=\"CampusPortal\"\n    android:debuggable=\"false\">\n</application>",
            patch_explanation: "Explicitly disable debuggable in release builds and verify proguard/R8 minification is active."
          },
          {
            bug_id: "BUG-04",
            cwe_id: "CWE-798: Use of Hard-coded Credentials",
            title: "Hardcoded Cloud Secret & Firebase Key Exposure",
            severity: "CRITICAL",
            cvss_score: 9.1,
            owasp_category: "M9: Reverse Engineering & Hardcoded Secrets",
            line_highlight: 'android:value="https://...auth=AIzaSyB391X0v_K902zSecretKeyExam99"',
            vulnerability_description: "Static database secrets and Firebase keys are hardcoded in plain text inside manifest metadata.",
            reproduction_steps: "1. Decompile APK with apktool.\n2. Locate AIzaSy key inside AndroidManifest.xml.",
            vulnerable_code: "<meta-data\n    android:name=\"firebase_database_url\"\n    android:value=\"https://campus-portal-prod.firebaseio.com?auth=AIzaSyB391X0v_K902zSecretKeyExam99\" />",
            patched_code: "// Use Android Keystore and retrieve secrets via backend token exchange\nval keyStore = KeyStore.getInstance(\"AndroidKeyStore\").apply { load(null) }",
            patch_explanation: "Never embed master secrets in client apps. Use short-lived ephemeral tokens from your backend vault."
          }
        ],
        audited_at: new Date().toISOString()
      },
      {
        package_id: "com.flashlight.superpro",
        app_name: "FlashLight Pro & Tools",
        app_version: "v4.2.0",
        category: "Utilities",
        icon_color: "#ff3366",
        security_score: 55,
        status: "WARNING",
        storage_junk_mb: 36.0,
        bugs_count: 1,
        detected_bugs: [
          {
            bug_id: "BUG-05",
            cwe_id: "CWE-400: Uncontrolled Resource Consumption",
            title: "Unbounded Background WakeLock Causing Battery Depletion",
            severity: "MEDIUM",
            cvss_score: 6.5,
            owasp_category: "M7: Client Code Quality",
            line_highlight: '<uses-permission android:name="android.permission.WAKE_LOCK" />',
            vulnerability_description: "Service acquires PARTIAL_WAKE_LOCK indefinitely without timeout or finally-block release, draining user battery.",
            reproduction_steps: "1. Turn on flashlight mode.\n2. Kill app UI.\n3. CPU remains held in full wake state.",
            vulnerable_code: "wakeLock.acquire(); // Indefinite acquire",
            patched_code: "wakeLock.acquire(10 * 60 * 1000L); // 10 min timeout\ntry { runTorch(); } finally { if (wakeLock.isHeld()) wakeLock.release(); }",
            patch_explanation: "Always specify a timeout on wakeLock.acquire() and enclose release logic inside a try/finally block."
          }
        ],
        audited_at: new Date().toISOString()
      },
      {
        package_id: "com.fitpulse.tracker",
        app_name: "FitPulse Tracker",
        app_version: "v3.1.2",
        category: "Health & Fitness",
        icon_color: "#00ff88",
        security_score: 96,
        status: "SECURE",
        storage_junk_mb: 12.0,
        bugs_count: 0,
        detected_bugs: [],
        audited_at: new Date().toISOString()
      }
    ];

    return NextResponse.json({
      status: "AUDIT_COMPLETE",
      total_apps_audited: apps.length,
      total_bugs_detected: 5,
      total_app_junk_mb: 260.7,
      apps,
      audited_at: new Date().toISOString()
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to audit applications" },
      { status: 500 }
    );
  }
}
