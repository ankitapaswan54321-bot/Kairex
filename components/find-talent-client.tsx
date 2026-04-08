"use client";

import { useEffect, useMemo, useState } from "react";
import { Globe2, MapPin, Search } from "lucide-react";

import { emptyTalentFilters, hospitalityRoles } from "@/lib/constants";
import { getPublishedCVs } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { CVDocument, TalentFilters } from "@/lib/types";

export function FindTalentClient() {
  const [filters, setFilters] = useState<TalentFilters>(emptyTalentFilters);
  const [profiles, setProfiles] = useState<CVDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    void getPublishedCVs()
      .then(setProfiles)
      .catch((nextError) => {
        setError(nextError instanceof Error ? nextError.message : "Unable to load talent listings.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return profiles.filter((profile) => {
      const roleMatch = filters.role === "All roles" || profile.role === filters.role;
      const countryMatch =
        !filters.country || profile.locationCountry.toLowerCase().includes(filters.country.toLowerCase());
      const cityMatch =
        !filters.city || profile.locationCity.toLowerCase().includes(filters.city.toLowerCase());
      const queryMatch =
        !filters.query ||
        [profile.name, profile.role, profile.summary, profile.skills.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(filters.query.toLowerCase());

      return roleMatch && countryMatch && cityMatch && queryMatch;
    });
  }, [filters, profiles]);

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Find Talent</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Search published hospitality profiles from anywhere in the world.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">
              Results are loaded from Firestore. There is no seeded candidate data in this app.
            </p>
          </div>
          <div className="rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-800">
            Published profiles: <span className="font-semibold">{profiles.length}</span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-4">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Role</span>
            <select
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              onChange={(event) => setFilters((current) => ({ ...current, role: event.target.value }))}
              value={filters.role}
            >
              <option>All roles</option>
              {hospitalityRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Country</span>
            <div className="relative">
              <Globe2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm"
                onChange={(event) => setFilters((current) => ({ ...current, country: event.target.value }))}
                placeholder="India, UAE, France"
                value={filters.country}
              />
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">City</span>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm"
                onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}
                placeholder="Mumbai, Dubai, Seoul"
                value={filters.city}
              />
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Search</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm"
                onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
                placeholder="Skill, title, summary"
                value={filters.query}
              />
            </div>
          </label>
        </div>
      </div>

      {!isFirebaseConfigured ? (
        <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-5 text-sm text-amber-700">
          Firebase is not configured yet, so live talent results cannot load.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-[1.75rem] border border-white/60 bg-white/85 p-8 text-sm text-slate-500 shadow-soft">
          Loading published profiles...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((profile) => (
            <article className="rounded-[1.75rem] border border-white/60 bg-white/85 p-6 shadow-soft" key={profile.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-950">{profile.name}</h3>
                  <p className="mt-1 text-sm font-medium text-brand-700">{profile.role}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {profile.locationCountry}
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-500">{profile.summary || profile.headline}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.skills.slice(0, 5).map((skill) => (
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                {profile.locationCity}, {profile.locationCountry}
              </div>
            </article>
          ))}

          {!filtered.length && !loading ? (
            <div className="rounded-[1.75rem] border border-white/60 bg-white/85 p-8 text-sm text-slate-500 shadow-soft md:col-span-2 2xl:col-span-3">
              No published profiles match the current filters yet.
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
