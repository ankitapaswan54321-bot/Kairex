"use client";

import { useEffect, useState } from "react";
import { Mail, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

import { AppLogo } from "@/components/logo";
import { isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/providers/auth-provider";

export function LoginPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { authStatus, sendMagicLink, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authStatus === "authenticated") {
      router.replace("/dashboard");
    }
  }, [authStatus, router]);

  async function handleEmailLink() {
    setError("");
    setMessage("");

    if (!username.trim() || !email.trim()) {
      setError("Username and email are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendMagicLink({ username: username.trim(), email: email.trim() });
      setMessage("Magic login link sent. Open it on this device to enter Kairex.");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to send login link.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      await signInWithGoogle({ username: username.trim(), email: email.trim() });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Google sign-in failed.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-mesh-gradient px-4 py-8 text-slate-950">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-white/60 bg-slate-950 px-8 py-10 text-white shadow-soft">
          <AppLogo className="[&_p:first-child]:text-white [&_p:last-child]:text-slate-400" />
          <div className="mt-12 max-w-xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-slate-300">
              <Sparkles className="h-3.5 w-3.5" />
              Global hospitality hiring
            </span>
            <h1 className="max-w-lg text-4xl font-semibold tracking-tight md:text-6xl">
              Kairex helps talent get discovered and employers hire globally.
            </h1>
            <p className="max-w-lg text-base leading-8 text-slate-300">
              Production-ready access starts here: secure login, real-time Firestore data, CV
              publishing, and employer wallet infrastructure built for scale.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                "Google OAuth and email-link authentication",
                "Real candidate CV storage and publishing",
                "Responsive dashboard ready for web and mobile"
              ].map((item) => (
                <div
                  className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300"
                  key={item}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center">
          <div className="w-full rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Login</p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                Enter the Kairex workspace
              </h2>
              <p className="text-sm leading-7 text-slate-500">
                Use an email login link or continue with Google. Your username is stored in your
                Kairex profile after sign-in.
              </p>
            </div>

            {!isFirebaseConfigured ? (
              <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                Firebase is not configured yet. Add the values from <code>.env.local</code> before
                login can work.
              </div>
            ) : null}

            <div className="mt-8 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Username</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-brand-400"
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your display name"
                  value={username}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-brand-400"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={email}
                />
              </label>
            </div>

            <div className="mt-6 grid gap-3">
              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                disabled={isSubmitting || !isFirebaseConfigured}
                onClick={() => void handleEmailLink()}
                type="button"
              >
                <Mail className="h-4 w-4" />
                Continue with email link
              </button>

              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-brand-200 hover:text-brand-700 disabled:opacity-60"
                disabled={isSubmitting || !isFirebaseConfigured}
                onClick={() => void handleGoogle()}
                type="button"
              >
                Continue with Google
              </button>
            </div>

            {message ? (
              <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {message}
              </p>
            ) : null}

            {error ? (
              <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
