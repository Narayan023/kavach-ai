"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { UserProfile, AuthState } from "@/types/auth";
import toast from "react-hot-toast";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role?: UserProfile["role"]) => Promise<boolean>;
  logout: () => void;
  quickLogin: (presetRole?: "Analyst" | "SecOps" | "Researcher") => void;
}

const STORAGE_KEY = "phishguard_auth_user";

const DEMO_USERS: Record<string, UserProfile> = {
  Analyst: {
    id: "usr_analyst_01",
    name: "Aarav Sharma",
    email: "aarav.sharma@cyberdefense.gov.in",
    role: "Security Analyst",
    organization: "National Cyber Coordination Centre",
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
    email: "vikram@threatintel.org",
    role: "Threat Researcher",
    organization: "ZeroDay Research Lab",
    joinedAt: "2023-11-20T14:15:00Z",
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as UserProfile;
        setUser(parsed);
      }
    } catch {
      // Ignore JSON parse errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, _password: string): Promise<boolean> => {
    setIsLoading(true);
    // Simulate brief authentication network delay
    await new Promise((r) => setTimeout(r, 600));

    // Match or create profile
    const existing = Object.values(DEMO_USERS).find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    const loggedInUser: UserProfile = existing || {
      id: `usr_${Date.now().toString(36)}`,
      name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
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
    _password: string,
    role: UserProfile["role"] = "Security Analyst"
  ): Promise<boolean> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 700));

    const newUser: UserProfile = {
      id: `usr_${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      organization: "Autonomous Security Team",
      joinedAt: new Date().toISOString(),
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setIsLoading(false);
    toast.success(`Account created successfully! Welcome, ${newUser.name}.`);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    toast.success("Successfully logged out.");
  };

  const quickLogin = (presetRole: "Analyst" | "SecOps" | "Researcher" = "Analyst") => {
    const demo = DEMO_USERS[presetRole];
    setUser(demo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
    toast.success(`Signed in as demo ${demo.role}: ${demo.name}`);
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
