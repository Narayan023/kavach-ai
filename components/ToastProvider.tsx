"use client";

import { Toaster } from "react-hot-toast";
import { useTheme } from "@/lib/themeContext";

export function ToastProvider() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Toaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: isDark ? "#131A2A" : "#FFFFFF",
          color: isDark ? "#F8FAFC" : "#0F172A",
          border: isDark ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid #E2E8F0",
          borderRadius: "12px",
          boxShadow: isDark
            ? "0 8px 24px rgba(0, 0, 0, 0.35)"
            : "0 4px 24px -4px rgba(15, 23, 42, 0.08)",
          fontSize: "13px",
          fontFamily: "var(--font-jakarta), Plus Jakarta Sans, sans-serif",
          maxWidth: "380px",
        },
        success: {
          iconTheme: { primary: isDark ? "#34D399" : "#047857", secondary: "#FFFFFF" },
        },
        error: {
          iconTheme: { primary: isDark ? "#FB7185" : "#BE123C", secondary: "#FFFFFF" },
          duration: 5000,
        },
      }}
    />
  );
}
