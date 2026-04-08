"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import {
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";

import { ensureUserRecords, getUserDocument } from "@/lib/firestore";
import { getFirebaseAuth, getGoogleProvider, isFirebaseConfigured } from "@/lib/firebase";
import type { AppUser, AuthStatus } from "@/lib/types";

const EMAIL_KEY = "kairex-email-link";
const USERNAME_KEY = "kairex-username-link";

type AuthContextValue = {
  authStatus: AuthStatus;
  firebaseUser: User | null;
  userProfile: AppUser | null;
  sendMagicLink: (input: { username: string; email: string }) => Promise<void>;
  signInWithGoogle: (input?: { username?: string; email?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<AppUser | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthStatus("unauthenticated");
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthStatus("unauthenticated");
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setFirebaseUser(null);
        setUserProfile(null);
        setAuthStatus("unauthenticated");
        return;
      }

      setFirebaseUser(nextUser);
      const fallbackUsername =
        window.localStorage.getItem(USERNAME_KEY) ||
        nextUser.displayName ||
        nextUser.email?.split("@")[0] ||
        "Kairex User";

      await ensureUserRecords({
        userId: nextUser.uid,
        username: fallbackUsername,
        email: nextUser.email ?? "",
        photoURL: nextUser.photoURL,
        provider: nextUser.providerData[0]?.providerId ?? "firebase"
      });

      const profile = await getUserDocument(nextUser.uid);
      setUserProfile(profile);
      setAuthStatus("authenticated");

      if (pathname === "/") {
        router.replace("/dashboard");
      }
    });

    return unsubscribe;
  }, [pathname, router]);

  useEffect(() => {
    if (!isFirebaseConfigured || typeof window === "undefined") {
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth || !isSignInWithEmailLink(auth, window.location.href)) {
      return;
    }

    const email = window.localStorage.getItem(EMAIL_KEY) ?? window.prompt("Confirm your email");
    if (!email) {
      return;
    }

    void signInWithEmailLink(auth, email, window.location.href).then(async (result) => {
      const username =
        window.localStorage.getItem(USERNAME_KEY) ||
        result.user.displayName ||
        result.user.email?.split("@")[0] ||
        "Kairex User";

      await ensureUserRecords({
        userId: result.user.uid,
        username,
        email: result.user.email ?? email,
        photoURL: result.user.photoURL,
        provider: result.user.providerData[0]?.providerId ?? "emailLink"
      });

      window.localStorage.removeItem(EMAIL_KEY);
      router.replace("/dashboard");
    });
  }, [router]);

  async function refreshProfile() {
    if (!firebaseUser) {
      setUserProfile(null);
      return;
    }

    const profile = await getUserDocument(firebaseUser.uid);
    setUserProfile(profile);
  }

  async function sendMagicLink(input: { username: string; email: string }) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Firebase is not configured.");
    }

    window.localStorage.setItem(EMAIL_KEY, input.email);
    window.localStorage.setItem(USERNAME_KEY, input.username);

    await sendSignInLinkToEmail(auth, input.email, {
      url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      handleCodeInApp: true
    });
  }

  async function signInWithGoogle(input?: { username?: string; email?: string }) {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error("Firebase is not configured.");
    }

    if (input?.username) {
      window.localStorage.setItem(USERNAME_KEY, input.username);
    }
    if (input?.email) {
      window.localStorage.setItem(EMAIL_KEY, input.email);
    }

    await signInWithPopup(auth, getGoogleProvider());
  }

  async function logout() {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }

    await signOut(auth);
    router.replace("/");
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      authStatus,
      firebaseUser,
      userProfile,
      sendMagicLink,
      signInWithGoogle,
      logout,
      refreshProfile
    }),
    [authStatus, firebaseUser, userProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
