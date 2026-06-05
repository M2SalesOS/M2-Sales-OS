import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDailyQuote } from "@/lib/quotes";
import { PinLogin } from "@/components/auth/pin-login";
import { COMPANY_NAME } from "@/lib/constants";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const quote = getDailyQuote();

  return (
    <main className="safe-top safe-bottom flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="mb-14 flex flex-col items-center gap-1.5">
        <div className="text-3xl font-semibold tracking-tight">
          M<span className="text-primary">²</span> Sales OS
        </div>
        <p className="text-sm text-muted-foreground">{COMPANY_NAME}</p>
      </div>

      <PinLogin />

      <p className="mt-14 max-w-xs text-center text-xs italic text-muted-foreground/60">
        „{quote}“
      </p>
    </main>
  );
}
