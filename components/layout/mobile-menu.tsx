"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { logout } from "@/actions/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

export function MobileMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in" />
        <Dialog.Content className="safe-bottom fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-border bg-card p-4 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom">
          <Dialog.Title className="sr-only">Menü</Dialog.Title>
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/30" />
          <div className="grid grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center text-xs",
                    active
                      ? "border-primary/50 bg-accent text-foreground"
                      : "border-border text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" />
                  <span className="leading-tight">{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
            <ThemeToggle />
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <LogOut className="size-4" /> Abmelden
              </button>
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
