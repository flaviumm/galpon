"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCategoryName } from "@/services/categories";
import { loadInventory, type DataSource } from "@/services/inventoryApi";
import { getLocationName } from "@/services/locations";
import type { InventoryState } from "@/types/domain";

export function ItemDetailView({ itemId }: { itemId: string }) {
  const [state, setState] = useState<InventoryState | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>("local");
  const [appError, setAppError] = useState("");

  useEffect(() => {
    loadInventory().then((result) => {
      setState(result.state);
      setDataSource(result.source);
    }).catch((error: unknown) => {
      setAppError(error instanceof Error ? error.message : "No se pudo cargar el objeto.");
    });
  }, []);

  const item = useMemo(() => state?.items.find((current) => current.id === itemId), [itemId, state]);
  const movements = useMemo(() => state?.movements.filter((movement) => movement.itemId === itemId) ?? [], [itemId, state]);

  if (!state) {
    return <p className="panel text-sm text-slate-500">{appError || "Cargando objeto..."}</p>;
  }

  if (!item) {
    return <p className="panel text-sm text-slate-500">No encontre este objeto en el inventario local.</p>;
  }

  return (
    <section className="space-y-5">
      <Link className="btn-secondary" href="/inventory">
        Volver al inventario
      </Link>

      <div className="panel">
        <p className="label">Detalle de objeto</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">{item.name}</h1>
        <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          Persistencia: {dataSource === "api" ? "API + PostgreSQL" : "Local de desarrollo"}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Info label="Categoria" value={getCategoryName(state.categories, item.categoryId)} />
          <Info label="Ubicacion" value={getLocationName(state.locations, item.locationId)} />
          <Info label="Cantidad" value={String(item.quantity)} />
          <Info label="Estado" value={item.status} />
          <Info label="Confianza IA" value={item.aiConfidence ? `${Math.round(item.aiConfidence * 100)}%` : "Sin IA"} />
          <Info label="Etiquetas" value={item.tags.length ? item.tags.join(", ") : "Sin etiquetas"} />
        </div>
        <div className="mt-5 rounded-3xl bg-slate-50 p-4">
          <p className="label">Notas</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{item.notes || "Sin notas."}</p>
        </div>
      </div>

      <div className="panel">
        <h2 className="text-2xl font-bold text-slate-950">Historial de movimientos</h2>
        <div className="mt-4 space-y-2">
          {movements.map((movement) => (
            <p key={movement.id} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {new Date(movement.createdAt).toLocaleString("es-AR")}: {getLocationName(state.locations, movement.fromLocationId)} a {getLocationName(state.locations, movement.toLocationId)}
            </p>
          ))}
          {movements.length === 0 && <p className="text-sm text-slate-500">Todavia no hay movimientos registrados.</p>}
        </div>
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4">
      <p className="label">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
