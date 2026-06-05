import { requireUser } from "@/lib/auth";
import { getDailyQuote } from "@/lib/quotes";
import { Sidebar } from "@/components/layout/sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { IdleLock } from "@/components/layout/idle-lock";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  const quote = getDailyQuote();

  return (
    <div className="flex min-h-dvh">
      <IdleLock />
      <Sidebar quote={quote} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
