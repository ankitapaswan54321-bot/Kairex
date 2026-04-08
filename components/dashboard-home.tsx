"use client";

import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, CreditCard, FileText, Search, UserCircle2 } from "lucide-react";

import { AppLogo } from "@/components/logo";

const cards = [
  {
    href: "/find-talent",
    title: "Find Talent",
    copy: "Search global hospitality professionals with role and location filters.",
    icon: Search
  },
  {
    href: "/create-cv",
    title: "Create CV",
    copy: "Build and publish a structured CV manually or through AI voice prompts.",
    icon: FileText
  },
  {
    href: "/employer-wallet",
    title: "Employer Wallet",
    copy: "Manage wallet balance, add funds, and review transaction history.",
    icon: CreditCard
  },
  {
    href: "/profile",
    title: "User Profile",
    copy: "Review your account info and jump directly to your published CV.",
    icon: UserCircle2
  }
];

export function DashboardHome() {
  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/60 bg-white/85 p-8 shadow-soft backdrop-blur">
        <AppLogo />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">Dashboard</p>
            <h2 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950">
              Run hiring, talent publishing, and wallet operations from one global Kairex workspace.
            </h2>
            <p className="max-w-2xl text-base leading-8 text-slate-500">
              Every primary workflow is routed, authenticated, Firestore-backed, and ready for
              future mobile expansion.
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-brand-100 bg-brand-50/80 p-6">
            <p className="text-sm font-semibold text-brand-800">Production readiness</p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-brand-900">
              <li>Authentication with Firebase Auth</li>
              <li>Firestore documents for users, CVs, wallet, and transactions</li>
              <li>Responsive pages aligned for future PWA and mobile app work</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              className="group rounded-[1.75rem] border border-white/60 bg-white/85 p-6 shadow-soft transition hover:-translate-y-1 hover:border-brand-200"
              href={card.href as Route}
              key={card.href}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-900 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-slate-950">{card.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-500">{card.copy}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-700">
                Open page
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
