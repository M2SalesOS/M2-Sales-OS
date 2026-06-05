"use client";

import { useEffect, useRef } from "react";
import { logout } from "@/actions/auth";
import { AUTO_LOCK_MINUTES } from "@/lib/constants";

// Auto-Lock: nach AUTO_LOCK_MINUTES ohne Interaktion wird ausgeloggt.
export function IdleLock() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const ms = AUTO_LOCK_MINUTES * 60_000;
    const reset = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void logout();
      }, ms);
    };
    const events = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ] as const;
    events.forEach((e) =>
      window.addEventListener(e, reset, { passive: true }),
    );
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return null;
}
