"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Delete, Loader2 } from "lucide-react";
import { login } from "@/actions/auth";
import { cn } from "@/lib/utils";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];

export function PinLogin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = useCallback(
    (value: string) => {
      setError(null);
      startTransition(async () => {
        const res = await login(value);
        if (res.ok) {
          router.replace("/dashboard");
          router.refresh();
        } else {
          setError(res.error);
          setShake(true);
          setPin("");
          window.setTimeout(() => setShake(false), 450);
        }
      });
    },
    [router],
  );

  const push = useCallback(
    (digit: string) => {
      if (pending) return;
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        const next = prev + digit;
        if (next.length === 6) submit(next);
        return next;
      });
    },
    [pending, submit],
  );

  const back = useCallback(() => {
    if (pending) return;
    setError(null);
    setPin((prev) => prev.slice(0, -1));
  }, [pending]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") push(e.key);
      else if (e.key === "Backspace") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [push, back]);

  return (
    <div className="flex flex-col items-center gap-9">
      <div className={cn("flex gap-4", shake && "animate-[shake_0.45s_ease-in-out]")}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "size-3.5 rounded-full border transition-all duration-200",
              i < pin.length
                ? "scale-110 border-primary bg-primary"
                : "border-muted-foreground/40",
              error && "border-destructive",
            )}
          />
        ))}
      </div>

      <p
        className={cn(
          "flex h-5 items-center gap-2 text-sm",
          error ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Prüfe …
          </>
        ) : (
          (error ?? "PIN eingeben")
        )}
      </p>

      <div className="grid grid-cols-3 gap-3.5">
        {KEYS.map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : k === "back" ? (
            <button
              key={i}
              type="button"
              onClick={back}
              disabled={pending}
              aria-label="Löschen"
              className="flex size-[68px] items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-accent active:bg-accent/70 disabled:opacity-40"
            >
              <Delete className="size-6" />
            </button>
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => push(k)}
              disabled={pending}
              className="size-[68px] rounded-full border border-border/60 bg-card/40 text-2xl font-light tabular-nums transition-all hover:border-border hover:bg-accent active:scale-95 disabled:opacity-40"
            >
              {k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
