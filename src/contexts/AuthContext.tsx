import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import type { AppUser } from "@/types/user";
import { getSupabaseClient } from "@/lib/supabase";
import { fetchProfileByUserId } from "@/services/profile";
import { buildAppUser } from "@/services/auth-session";
import {
  signInWithEmail,
  signUpWithEmail,
  signOutClient,
  sendPhoneOtp as sendPhoneOtpRequest,
  verifyPhoneOtp as verifyPhoneOtpRequest,
} from "@/services/auth";
import { readStoredLang, translate } from "@/lib/translations";

export type User = AppUser;

interface SignupResult {
  success: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
  isAdmin?: boolean;
}

type LoginResult =
  | { success: true; isAdmin: boolean }
  | { success: false; error: string };

interface AuthContextType {
  user: AppUser | null;
  authReady: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  signup: (name: string, email: string, password: string) => Promise<SignupResult>;
  sendPhoneOtp: (
    phoneE164: string,
    fullName?: string,
  ) => Promise<{ success: boolean; error?: string }>;
  verifyPhoneOtp: (phoneE164: string, token: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  authDialogOpen: boolean;
  openAuthDialog: (tab?: "login" | "signup") => void;
  closeAuthDialog: () => void;
  defaultTab: "login" | "signup";
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [defaultTab, setDefaultTab] = useState<"login" | "signup">("login");

  const applySession = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null);
      return;
    }
    const profile = await fetchProfileByUserId(session.user.id);
    if (profile?.is_blocked) {
      await signOutClient();
      setUser(null);
      return;
    }
    setUser(buildAppUser(session.user, profile));
  }, []);

  const refreshUser = useCallback(async () => {
    const { data: { session } } = await getSupabaseClient().auth.getSession();
    await applySession(session);
  }, [applySession]);

  useEffect(() => {
    let cancelled = false;
    const supabase = getSupabaseClient();

    void (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (cancelled) return;
      await applySession(session);
      setAuthReady(true);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
      setAuthReady(true);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [applySession]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const result = await signInWithEmail(email, password);
    if (!result.ok) return { success: false, error: result.message };
    const { data: { session } } = await getSupabaseClient().auth.getSession();
    if (!session?.user) {
      setUser(null);
      return { success: true, isAdmin: false };
    }
    const profile = await fetchProfileByUserId(session.user.id);
    if (profile?.is_blocked) {
      await signOutClient();
      setUser(null);
      return {
        success: false,
        error: translate(readStoredLang(), "auth.accountBlocked"),
      };
    }
    const appUser = buildAppUser(session.user, profile);
    setUser(appUser);
    return { success: true, isAdmin: appUser.role === "admin" };
  };

  const sendPhoneOtp = async (
    phoneE164: string,
    fullName?: string,
  ): Promise<{ success: boolean; error?: string }> => {
    const result = await sendPhoneOtpRequest(phoneE164, {
      fullName: fullName?.trim() || undefined,
    });
    if (!result.ok) return { success: false, error: result.message };
    return { success: true };
  };

  const verifyPhoneOtp = async (
    phoneE164: string,
    token: string,
  ): Promise<LoginResult> => {
    const result = await verifyPhoneOtpRequest(phoneE164, token);
    if (!result.ok) return { success: false, error: result.message };
    const {
      data: { session },
    } = await getSupabaseClient().auth.getSession();
    if (!session?.user) {
      setUser(null);
      return { success: true, isAdmin: false };
    }
    const profile = await fetchProfileByUserId(session.user.id);
    if (profile?.is_blocked) {
      await signOutClient();
      setUser(null);
      return {
        success: false,
        error: translate(readStoredLang(), "auth.accountBlocked"),
      };
    }
    const appUser = buildAppUser(session.user, profile);
    setUser(appUser);
    return { success: true, isAdmin: appUser.role === "admin" };
  };

  const signup = async (name: string, email: string, password: string): Promise<SignupResult> => {
    const result = await signUpWithEmail(name, email, password);
    if (!result.ok) return { success: false, error: result.message };
    if (result.needsEmailConfirmation) return { success: true, needsEmailConfirmation: true };
    const { data: { session } } = await getSupabaseClient().auth.getSession();
    if (!session?.user) {
      setUser(null);
      return { success: true };
    }
    const profile = await fetchProfileByUserId(session.user.id);
    if (profile?.is_blocked) {
      await signOutClient();
      setUser(null);
      return { success: false, error: translate(readStoredLang(), "auth.accountBlocked") };
    }
    const appUser = buildAppUser(session.user, profile);
    setUser(appUser);
    return { success: true, isAdmin: appUser.role === "admin" };
  };

  const logout = async () => {
    const result = await signOutClient();
    if (!result.ok) console.warn(result.message);
    setUser(null);
  };

  const openAuthDialog = (tab: "login" | "signup" = "login") => {
    setDefaultTab(tab);
    setAuthDialogOpen(true);
  };

  const closeAuthDialog = () => setAuthDialogOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin: user?.role === "admin",
        login,
        signup,
        sendPhoneOtp,
        verifyPhoneOtp,
        logout,
        authDialogOpen,
        openAuthDialog,
        closeAuthDialog,
        defaultTab,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
