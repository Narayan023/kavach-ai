"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
  Briefcase,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import type { UserProfile } from "@/types/auth";
import toast from "react-hot-toast";

export default function SignUpPage() {
  const router = useRouter();
  const { signup, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserProfile["role"]>("Security Analyst");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: "None", color: "bg-slate-200 dark:bg-slate-700" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-[#BE123C]" };
    if (score <= 3) return { score: 2, label: "Good", color: "bg-[#B45309]" };
    return { score: 3, label: "Strong", color: "bg-[#047857]" };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (!agreeTerms) {
      toast.error("Please accept the terms of service.");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await signup(name, email, password, role);
      if (success) {
        router.push("/");
      }
    } catch {
      toast.error("Account registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-[#4F46E5] text-white mb-3 shadow-sm">
            <ShieldCheck className="w-7 h-7" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            Create <span className="text-[#4F46E5] dark:text-indigo-300">PhishGuard Account</span>
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5">
            Join the autonomous AI threat defense platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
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
            <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Work / Security Email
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
              Defense Role
            </label>
            <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] transition-all">
              <Briefcase className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserProfile["role"])}
                className="w-full bg-transparent pl-10 pr-4 py-2.5 text-xs text-[#0F172A] dark:text-[#F8FAFC] outline-none cursor-pointer"
              >
                <option value="Security Analyst">Security Analyst</option>
                <option value="SecOps Engineer">SecOps Engineer</option>
                <option value="Threat Researcher">Threat Researcher</option>
                <option value="Standard User">General User / Privacy Advocate</option>
              </select>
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters..."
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

            {password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 grid grid-cols-3 gap-1">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1 rounded-full ${
                        strength.score >= idx ? strength.color : "bg-slate-200 dark:bg-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-[#64748B] font-mono">{strength.label}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative flex items-center bg-[#F8FAFC] dark:bg-[#0B0F19]/60 border border-[#E2E8F0] dark:border-white/[0.08] rounded-xl focus-within:border-[#4F46E5] focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#0B0F19] transition-all">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 outline-none font-mono"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 cursor-pointer text-xs text-[#475569] dark:text-[#94A3B8]">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-0 w-3.5 h-3.5 shrink-0"
            />
            <span>I agree to the Security Terms of Service and Threat Analysis Policies.</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs uppercase tracking-wider disabled:opacity-40 transition-colors shadow-sm"
          >
            {isSubmitting ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Create Secure Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8] pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[#4F46E5] dark:text-indigo-300 hover:underline font-semibold ml-1"
          >
            Sign In here
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
