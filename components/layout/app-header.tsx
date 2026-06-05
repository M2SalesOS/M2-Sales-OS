"use client";

import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { activeItem } from "@/lib/navigation";
import { logout } from "@/actions/auth";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader() {
  const pathname = usePathname();
  const current = activeItem(pathname);

  return (
    <header className="safe-top sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur md:px-6">
      <span className="font-semibold md:hidden">
        M<span className="text-primary">²</span>
      </span>
      <h1 className="hidden text-sm font-medium text-muted-foreground md:block">
        {current?.label ?? ""}
      </h1>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <form action={logout}>
          <button
            type="submit"
            aria-label="Abmelden"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </header>
  );
}
