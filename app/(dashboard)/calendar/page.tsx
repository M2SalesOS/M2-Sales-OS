import { Calendar } from "lucide-react";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export default function CalendarPage() {
  return (
    <ModulePlaceholder
      title="Kalender"
      icon={Calendar}
      note="Kommt in P1 (Apple Kalender via CalDAV, read-only zuerst)."
    />
  );
}
