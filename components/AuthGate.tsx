"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Zap,
  Sun,
  Moon,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useTheme } from "@/lib/themeContext";
import toast from "react-hot-toast";

export function AuthGate() {
  const { login, signup, quickLogin, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter both email and password.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signup(name, email, password, "Security Analyst");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = () => {
    setEmail("aarav.sharma@phishguard.ai");
    setPassword("PhishGuard@2026");
    quickLogin("Analyst");
  };

  return (
    <div className="min-h-screen workspace-canvas flex flex-col justify-center items-center px-4 py-10 relative">
      {/* Top-right Light/Dark Switch */}
      <div className="fixed top-5 right-5 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          className="p-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#131A2A] text-[#475569] dark:text-[#F8FAFC] shadow-sm hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors"
        >
          {theme === "light" ? (
            <Moon className="w-4 h-4 text-[#0F172A]" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="w-full max-w-md enterprise-card p-8"
      >
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#4F46E5] text-white mb-3.5 shadow-sm">
            <Shield className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
              PhishGuard
            </h1>
            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#EEF2FF] dark:bg-[#4F46E5]/20 text-[#4F46E5] dark:text-indigo-300">
              AI
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5 font-medium">
            Real-Time Multi-Modal AI Threat Defense
          </p>
        </div>

        {/* Segmented Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-[#E2E8F0] dark:border-white/[0.08] mb-6">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === "signin"
                ? "bg-[#FFFFFF] dark:bg-[#1E293B] text-[#4F46E5] dark:text-indigo-300 shadow-sm"
                : "text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === "signup"
                ? "bg-[#FFFFFF] dark:bg-[#1E293B] text-[#4F46E5] dark:text-indigo-300 shadow-sm"
                : "text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
            }`}
          >
            Create Account
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === "signin" ? (
            <motion.form
              key="signin-form"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.16 }}
              onSubmit={handleSignIn}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@phishguard.ai"
                    className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-transparent pl-10 pr-11 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs uppercase tracking-wider disabled:opacity-50 transition-colors shadow-sm"
              >
                <span>{isSubmitting ? "Signing In..." : "Sign In to PhishGuard"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] space-y-2.5">
                <button
                  type="button"
                  onClick={handleQuickDemoLogin}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EEF2FF] dark:bg-[#4F46E5]/15 hover:bg-indigo-100/80 dark:hover:bg-[#4F46E5]/25 border border-indigo-200 dark:border-indigo-500/30 text-[#4F46E5] dark:text-indigo-300 font-bold text-xs transition-colors"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Quick Demo Login</span>
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="signup-form"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.16 }}
              onSubmit={handleSignUp}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@phishguard.ai"
                    className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-transparent pl-10 pr-11 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs uppercase tracking-wider disabled:opacity-50 transition-colors shadow-sm"
              >
                <span>{isSubmitting ? "Creating Account..." : "Create Account & Enter Console"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-center gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
          <span>Client-side verified session • Zero external DB required</span>
        </div>
      </motion.div>
    </div>
  );
}
