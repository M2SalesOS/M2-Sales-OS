import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  LayoutGrid,
  Users,
  TrendingUp,
  Brain,
  Target,
  ListTodo,
  Database,
  Calendar,
  Wallet,
  Settings,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  ready?: boolean; // P0 fertig (kein "bald"-Label)
  mobile?: boolean; // erscheint in der iPhone-Bottom-Bar
}

// Reihenfolge wie in der Spezifikation (Sidebar links).
export const NAV_ITEMS: NavItem[] = [
  { label: "Business Overview", href: "/business-overview", icon: LayoutGrid },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, ready: true, mobile: true },
  { label: "CRM", href: "/crm", icon: Users },
  { label: "Performance", href: "/performance", icon: TrendingUp, ready: true, mobile: true },
  { label: "M² Sales Brain", href: "/brain", icon: Brain },
  { label: "Deal Pipeline", href: "/deals", icon: Target, ready: true, mobile: true },
  { label: "Tasks", href: "/tasks", icon: ListTodo, ready: true, mobile: true },
  { label: "Database", href: "/database", icon: Database },
  { label: "Kalender", href: "/calendar", icon: Calendar },
  { label: "Accounting", href: "/accounting", icon: Wallet },
  { label: "Einstellungen", href: "/settings", icon: Settings, ready: true },
];

export function activeItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find(
    (i) => pathname === i.href || pathname.startsWith(`${i.href}/`),
  );
}
