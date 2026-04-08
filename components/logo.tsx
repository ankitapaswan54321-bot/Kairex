import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function AppLogo({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-soft">
        <Sparkles className="h-5 w-5" />
      </div>
      <div>
        <p className="text-lg font-semibold tracking-tight text-slate-950">Kairex</p>
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Global Talent Cloud</p>
      </div>
    </div>
  );
}
