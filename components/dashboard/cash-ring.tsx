"use client";

import { useState } from "react";
import { formatEUR, cn } from "@/lib/utils";

interface RingData {
  ist: number;
  ziel: number;
}

export function CashRing({
  month,
  quarter,
}: {
  month: RingData;
  quarter: RingData;
}) {
  const [mode, setMode] = useState<"month" | "quarter">("month");
  const data = mode === "month" ? month : quarter;
  const pct = data.ziel > 0 ? Math.min(1, data.ist / data.ziel) : 0;
  const r = 70;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 inline-flex rounded-lg border border-border bg-card/50 p-1 text-xs">
        {(["month", "quarter"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "rounded-md px-3 py-1 font-medium transition-colors",
              mode === m
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m === "month" ? "Monat" : "Quartal"}
          </button>
        ))}
      </div>

      <div className="relative size-44">
        <svg className="size-full -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={r}
            className="fill-none stroke-muted"
            strokeWidth="12"
          />
          <circle
            cx="80"
            cy="80"
            r={r}
            className="fill-none stroke-primary transition-[stroke-dashoffset] duration-500"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl font-semibold tabular-nums">
            {Math.round(pct * 100)}%
          </div>
          <div className="text-xs text-muted-foreground">
            {formatEUR(data.ist)}
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-muted-foreground">
        Ziel {formatEUR(data.ziel)}
      </div>
    </div>
  );
}
