# PhishGuard — Mobile & Web Threat Defense Platform

**PhishGuard** is an enterprise-grade autonomous security console and threat simulation platform protecting smartphones and browsers against phishing URLs, reverse-UPI payment traps, TRAI DLT smishing bots, OTP-stealing banking APKs, coercive "Digital Arrest" vishing calls, and MMI call-forwarding hijacks.

## Core Modules

- **Threat Scanner**: Multi-modal inspection for URLs, images/deepfakes, SMS/WhatsApp messages, UPI payment intents, Android APKs, voice transcripts, and automated device storage/app audits.
- **Scam Simulation Lab**: Interactive 5-tab attack simulation suite with Explainable AI (XAI) risk attribution, vernacular Hindi/Marathi citizen warnings, and a live Android 14 Phone Screen Simulator.
- **Live Web Surfer**: Real-time URL interceptor and browser shield popup with instant Safe / Suspicious / Dangerous verdicts.
- **Shield & Extension Setup**: Browser extension installation guide, PWA standalone support, and configurable background sweep intervals.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the PhishGuard console.

## Production Deployment (Vercel)

```bash
npm run build
```

Deploy directly on [Vercel](https://vercel.com/new). Optionally set `BACKEND_URL` in environment variables to connect an external FastAPI analysis service; otherwise all `/api/*` endpoints run deterministic built-in detection engines.
