import { AppShell } from "@/components/AppShell";
import { ControlCenter } from "@/components/ControlCenter";

export default function IdentifyPage() {
  return (
    <AppShell>
      <ControlCenter initialSection="identify" />
    </AppShell>
  );
}
