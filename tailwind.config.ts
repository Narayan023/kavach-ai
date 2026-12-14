import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        kavach: {
          bg: "var(--bg)",
          surface: "var(--surface)",
          "surface-muted": "var(--surface-muted)",
          border: "var(--border)",
          "border-strong": "var(--border-strong)",
          accent: "var(--accent)",
          "accent-dim": "var(--accent-hover)",
          "accent-soft": "var(--accent-soft)",
          green: "var(--green)",
          "green-soft": "var(--green-soft)",
          yellow: "var(--yellow)",
          "yellow-soft": "var(--yellow-soft)",
          red: "var(--red)",
          "red-soft": "var(--red-soft)",
          muted: "var(--text-muted)",
          text: "var(--text)",
          "text-dim": "var(--text-dim)",
        },
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(15, 23, 42, 0.06)",
        "card-hover": "0 8px 30px -4px rgba(15, 23, 42, 0.09)",
      },
      animation: {
        "radar-sweep": "radar-sweep 2s linear infinite",
        "pulse-scan": "pulse-scan 1.5s ease-in-out infinite",
        "threat-ring": "threat-ring 1s ease-out forwards",
        "fade-up": "fade-up 0.4s ease-out forwards",
        "shimmer": "shimmer 1.5s infinite",
        "scan-line": "scan-line 2s linear infinite",
      },
      keyframes: {
        "radar-sweep": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "pulse-scan": {
          "0%, 100%": { opacity: "0.4", transform: "scaleY(1)" },
          "50%": { opacity: "1", transform: "scaleY(1.5)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "scan-line": {
          "0%": { top: "0%", opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
