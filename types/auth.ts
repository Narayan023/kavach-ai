// ─── Authentication & User Types ──────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "Security Analyst" | "SecOps Engineer" | "Threat Researcher" | "Standard User";
  organization?: string;
  avatarUrl?: string;
  joinedAt: string;
}

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
