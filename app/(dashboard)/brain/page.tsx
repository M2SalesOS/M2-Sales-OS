import { Brain } from "lucide-react";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export default function BrainPage() {
  return (
    <ModulePlaceholder
      title="M² Sales Brain"
      icon={Brain}
      note="Kommt in P1 (Claude API mit Datenbankzugriff)."
    />
  );
}
