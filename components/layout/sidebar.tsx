"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar({ quote }: { quote: string }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card/30 md:flex">
      <div className="flex flex-col gap-1.5 px-5 pb-4 pt-6">
        <div className="text-xl font-semibold tracking-tight">
          M<span className="text-primary">²</span> Sales OS
        </div>
        <p className="text-xs italic leading-snug text-muted-foreground">
          „{quote}“
        </p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              )}
            >
              <Icon
                className={cn("size-4 shrink-0", active && "text-primary")}
              />
              <span className="truncate">{item.label}</span>
              {!item.ready && (
                <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  bald
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
