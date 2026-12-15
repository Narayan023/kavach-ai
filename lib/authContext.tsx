"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { UserProfile, AuthState } from "@/types/auth";
import toast from "react-hot-toast";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  signup: (
    name: string,
    email: string,
    password: string,
    role?: UserProfile["role"]
  ) => Promise<boolean>;
  logout: () => void;
  quickLogin: (presetRole?: "Analyst" | "SecOps" | "Researcher") => void;
}

const STORAGE_KEY = "phishguard_user";
const ACCOUNTS_KEY = "phishguard_accounts";

const DEMO_USERS: Record<string, UserProfile> = {
  Analyst: {
    id: "usr_analyst_01",
    name: "Aarav Sharma",
    email: "aarav.sharma@phishguard.ai",
    role: "Security Analyst",
    organization: "PhishGuard Threat Defense",
    joinedAt: "2024-03-15T09:00:00Z",
  },
  SecOps: {
    id: "usr_secops_02",
    name: "Priya Nair",
    email: "priya.nair@phishguard.ai",
    role: "SecOps Engineer",
    organization: "PhishGuard Security Operations",
    joinedAt: "2024-01-10T11:30:00Z",
  },
  Researcher: {
    id: "usr_research_03",
    name: "Vikram Sengupta",
    email: "vikram@phishguard.ai",
    role: "Threat Researcher",
    organization: "PhishGuard Research Lab",
    joinedAt: "2023-11-20T14:15:00Z",
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("phishguard_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored) as UserProfile;
        setUser(parsed);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch {
      // Ignore JSON parse errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return false;
    }
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return false;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 250));

    let savedAccounts: Record<string, UserProfile> = {};
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (raw) savedAccounts = JSON.parse(raw);
    } catch {
      // Ignore
    }

    const demoMatch = Object.values(DEMO_USERS).find(
      (u) => u.email.toLowerCase() === cleanEmail
    );

    const loggedInUser: UserProfile = savedAccounts[cleanEmail] ||
      demoMatch || {
        id: `usr_${Date.now().toString(36)}`,
        name: cleanEmail
          .split("@")[0]
          .replace(/[._-]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        email: cleanEmail,
        role: "Security Analyst",
        organization: "PhishGuard Defense",
        joinedAt: new Date().toISOString(),
      };

    setUser(loggedInUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
    setIsLoading(false);
    toast.success(`Welcome back, ${loggedInUser.name}!`);
    return true;
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserProfile["role"] = "Security Analyst"
  ): Promise<boolean> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      toast.error("Please enter your full name.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return false;
    }
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return false;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 250));

    const newUser: UserProfile = {
      id: `usr_${Date.now().toString(36)}`,
      name: cleanName,
      email: cleanEmail,
      role,
      organization: "PhishGuard Defense",
      joinedAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      const savedAccounts: Record<string, UserProfile> = raw ? JSON.parse(raw) : {};
      savedAccounts[cleanEmail] = newUser;
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(savedAccounts));
    } catch {
      // Ignore storage error
    }

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setIsLoading(false);
    toast.success(`Account created! Welcome, ${newUser.name}.`);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("phishguard_auth_user");
    toast.success("Signed out of PhishGuard.");
  };

  const quickLogin = (presetRole: "Analyst" | "SecOps" | "Researcher" = "Analyst") => {
    const demo = DEMO_USERS[presetRole];
    setUser(demo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
    toast.success(`Signed in as ${demo.name} (${demo.role})`);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        quickLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
