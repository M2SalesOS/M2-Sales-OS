import type { LucideIcon } from "lucide-react";

export function ModulePlaceholder({
  title,
  icon: Icon,
  note,
}: {
  title: string;
  icon: LucideIcon;
  note?: string;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-card text-primary">
        <Icon className="size-6" />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {note ?? "Dieses Modul kommt in einer späteren Phase."}
      </p>
    </div>
  );
}
