"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Zap,
  CheckCircle2,
  ChevronLeft,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const { login, quickLogin, isLoading, isAuthenticated, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await login(email, password);
      if (success) {
        router.push("/");
      }
    } catch {
      toast.error("Failed to sign in. Please verify your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = (role: "Analyst" | "SecOps" | "Researcher") => {
    quickLogin(role);
    router.push("/");
  };

  return (
    <div className="min-h-screen workspace-canvas flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors font-semibold"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Security Console</span>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-md enterprise-card p-8"
      >
        <div className="text-center mb-7">
          <div className="inline-flex p-3 rounded-2xl bg-[#4F46E5] text-white mb-3 shadow-sm">
            <Shield className="w-7 h-7" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            Sign in to <span className="text-[#4F46E5] dark:text-indigo-300">PhishGuard</span>
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5">
            Enterprise Threat Intelligence &amp; Safe Browsing Console
          </p>
        </div>

        {isAuthenticated && user && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/12 border border-[#A7F3D0] dark:border-emerald-500/25 text-xs text-[#047857] dark:text-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Signed in as <strong>{user.name}</strong>
              </span>
            </div>
            <Link
              href="/"
              className="px-2.5 py-1 rounded-md bg-[#047857] text-white font-bold hover:bg-[#065F46]"
            >
              Dashboard
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => toast("Enter any password or select a quick access profile below.", { icon: "ℹ️" })}
                className="text-[11px] text-[#4F46E5] dark:text-indigo-300 hover:underline font-medium"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-transparent pl-10 pr-11 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-xs text-[#475569] dark:text-[#94A3B8]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-0 w-3.5 h-3.5"
            />
            <span>Keep security session active</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs uppercase tracking-wider disabled:opacity-40 transition-colors shadow-sm"
          >
            {isSubmitting ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Console</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider mb-2.5">
            <Zap className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
            <span>Quick Role Access</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["Analyst", "SecOps", "Researcher"] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleQuickDemo(role)}
                className="px-2 py-2 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-[11px] text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#4F46E5] dark:hover:text-indigo-300 transition-colors font-semibold text-center"
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-[#4F46E5] dark:text-indigo-300 hover:underline font-semibold ml-1"
          >
            Create an Account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
