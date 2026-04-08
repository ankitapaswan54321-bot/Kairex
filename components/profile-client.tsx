"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PencilLine } from "lucide-react";

import { getCVDocument, updateUsername } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { CVDocument } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";

export function ProfileClient() {
  const { firebaseUser, userProfile, refreshProfile } = useAuth();
  const [cv, setCv] = useState<CVDocument | null>(null);
  const [username, setUsername] = useState(userProfile?.username || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setUsername(userProfile?.username || "");
  }, [userProfile]);

  useEffect(() => {
    if (!firebaseUser || !isFirebaseConfigured) {
      return;
    }

    void getCVDocument(firebaseUser.uid)
      .then(setCv)
      .catch((nextError) => {
        setError(nextError instanceof Error ? nextError.message : "Unable to load CV profile.");
      });
  }, [firebaseUser]);

  async function handleSaveUsername() {
    if (!firebaseUser) {
      return;
    }

    setSaving(true);
    setStatus("");
    setError("");

    try {
      await updateUsername(firebaseUser.uid, username.trim());
      await refreshProfile();
      setStatus("Profile updated.");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">User Profile</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Account information</h2>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-100 text-xl font-semibold text-brand-700">
            {(userProfile?.username || "K").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-950">{userProfile?.username || "Kairex user"}</p>
            <p className="text-sm text-slate-500">{userProfile?.email || firebaseUser?.email}</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Username</span>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              onChange={(event) => setUsername(event.target.value)}
              value={username}
            />
          </label>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            disabled={saving}
            onClick={() => void handleSaveUsername()}
            type="button"
          >
            <PencilLine className="h-4 w-4" />
            {saving ? "Saving..." : "Edit profile"}
          </button>
        </div>

        {status ? (
          <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {status}
          </p>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
      </div>

      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Uploaded CV</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-950">Current published profile</h3>
          </div>
          <Link
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            href="/create-cv"
          >
            Edit CV
          </Link>
        </div>

        {cv ? (
          <div className="mt-6 rounded-[1.75rem] border border-slate-100 bg-slate-50 p-6">
            <h4 className="text-xl font-semibold text-slate-950">{cv.name}</h4>
            <p className="mt-1 text-sm font-medium text-brand-700">{cv.role}</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">{cv.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cv.skills.map((skill) => (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700" key={skill}>
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-5 text-sm text-slate-500">
              {cv.locationCity}, {cv.locationCountry}
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-[1.75rem] border border-slate-100 bg-slate-50 p-6 text-sm text-slate-500">
            No CV uploaded yet. Create one from the Create CV page.
          </div>
        )}
      </div>
    </section>
  );
}
