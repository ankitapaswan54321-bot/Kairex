"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BriefcaseBusiness,
  CreditCard,
  FileText,
  LayoutGrid,
  LogOut,
  Search,
  UserCircle2
} from "lucide-react";

import { AppLogo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/find-talent", label: "Find Talent", icon: Search },
  { href: "/create-cv", label: "Create CV", icon: FileText },
  { href: "/employer-wallet", label: "Employer Wallet", icon: CreditCard },
  { href: "/profile", label: "User Profile", icon: UserCircle2 }
];

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { logout, userProfile } = useAuth();

  return (
    <div className="min-h-screen bg-mesh-gradient">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl gap-6 px-4 py-4 md:px-6">
        <aside className="hidden w-72 shrink-0 rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-soft backdrop-blur xl:flex xl:flex-col">
          <AppLogo />

          <nav className="mt-10 flex flex-1 flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                    active
                      ? "bg-brand-600 text-white shadow-soft"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  )}
                  href={item.href as Route}
                  key={item.href}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                <BriefcaseBusiness className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{userProfile?.username || "Kairex user"}</p>
                <p className="text-xs text-slate-500">{userProfile?.email || "Authenticated workspace"}</p>
              </div>
            </div>

            <button
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-brand-200 hover:text-brand-700"
              onClick={() => void logout()}
              type="button"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col gap-6">
          <header className="flex flex-col gap-4 rounded-[2rem] border border-white/60 bg-white/80 p-4 shadow-soft backdrop-blur md:flex-row md:items-center md:justify-between">
            <div className="xl:hidden">
              <AppLogo />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Welcome back</p>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                {userProfile?.username || "Kairex user"}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2 xl:hidden">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    className={cn(
                      "rounded-2xl px-4 py-2 text-sm font-medium transition",
                      active ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700"
                    )}
                    href={item.href as Route}
                    key={item.href}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </header>

          <main className="pb-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
