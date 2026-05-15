import { AppShell } from "@/components/AppShell";
import { ControlCenter } from "@/components/ControlCenter";

export default function InventoryPage() {
  return (
    <AppShell>
      <ControlCenter initialSection="inventory" />
    </AppShell>
  );
}
