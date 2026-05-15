import type { LocationStatus } from "@/types/domain";

const labels: Record<LocationStatus, string> = {
  available: "Disponible",
  occupied: "Ocupada",
  full: "Saturada",
  potential: "Potencial",
  inactive: "Inactiva"
};

const styles: Record<LocationStatus, string> = {
  available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  occupied: "bg-sky-50 text-sky-700 border-sky-200",
  full: "bg-amber-50 text-amber-800 border-amber-200",
  potential: "bg-violet-50 text-violet-700 border-violet-200",
  inactive: "bg-slate-100 text-slate-500 border-slate-200"
};

export function StatusBadge({ status }: { status: LocationStatus }) {
  return <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status]}`}>{labels[status]}</span>;
}
