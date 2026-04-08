"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/providers/auth-provider";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { authStatus } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/");
    }
  }, [authStatus, router]);

  if (authStatus !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-gradient px-6">
        <div className="rounded-3xl border border-white/70 bg-white/90 px-8 py-6 text-sm text-slate-600 shadow-soft">
          Loading your Kairex workspace...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
