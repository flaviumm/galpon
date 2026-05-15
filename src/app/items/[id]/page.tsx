import { AppShell } from "@/components/AppShell";
import { ItemDetailView } from "@/components/ItemDetailView";

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <AppShell>
      <ItemDetailView itemId={id} />
    </AppShell>
  );
}
