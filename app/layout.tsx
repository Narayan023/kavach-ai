import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";
import { AuthProvider } from "@/lib/authContext";
import { WebShieldProvider } from "@/lib/webShieldContext";
import { ThemeProvider } from "@/lib/themeContext";
import { GuardianProvider } from "@/lib/guardianContext";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
});

export const viewport: Viewport = {
  themeColor: "#F1F5F9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "PhishGuard — Mobile & Web Threat Defense",
  description:
    "Enterprise smartphone and browser protection against phishing URLs, reverse-UPI traps, smishing bots, banking spyware APKs, and vishing calls.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "PhishGuard — Mobile & Web Threat Defense",
    description:
      "Autonomous smartphone and browser protection against phishing URLs, reverse-UPI traps, smishing bots, banking spyware APKs, and vishing calls.",
    siteName: "PhishGuard",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PhishGuard",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="font-sans antialiased bg-[#F1F5F9] dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F8FAFC] selection:bg-indigo-600/15 selection:text-indigo-700 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200 transition-colors duration-200">
        <ThemeProvider>
          <ToastProvider />
          <AuthProvider>
            <WebShieldProvider>
              <GuardianProvider>{children}</GuardianProvider>
            </WebShieldProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
