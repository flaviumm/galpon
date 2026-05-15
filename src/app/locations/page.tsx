import { AppShell } from "@/components/AppShell";
import { ControlCenter } from "@/components/ControlCenter";

export default function LocationsPage() {
  return (
    <AppShell>
      <ControlCenter initialSection="locations" />
    </AppShell>
  );
}
