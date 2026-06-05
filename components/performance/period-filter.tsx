"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PERIODS, type Period } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function PeriodFilter({ value }: { value: Period }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const set = (p: Period) => {
    const sp = new URLSearchParams(params.toString());
    sp.set("period", p);
    router.push(`${pathname}?${sp.toString()}`);
  };

  return (
    <div className="inline-flex rounded-lg border border-border bg-card/50 p-1">
      {PERIODS.map((p) => (
        <button
          key={p.value}
          type="button"
          onClick={() => set(p.value)}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            value === p.value
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
