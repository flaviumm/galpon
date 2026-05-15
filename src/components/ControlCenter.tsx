"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { LocationMap } from "@/components/LocationMap";
import { StatusBadge } from "@/components/StatusBadge";
import { findCategoryByName, getCategoryName } from "@/services/categories";
import { archiveItem, classifyObjectImage, deactivateLocation, loadInventory, saveItem, saveLocation, type DataSource } from "@/services/inventoryApi";
import { createId } from "@/services/localInventory";
import { findLocationByName, getLocationName } from "@/services/locations";
import { isLowAiConfidence, searchItems } from "@/services/items";
import type { AiClassificationResult, InventoryState, Item, ItemStatus, Location, LocationStatus, LocationType } from "@/types/domain";

const locationTypes: LocationType[] = ["zone", "shelf", "box", "drawer", "cabinet", "wall", "container", "other"];
const locationStatuses: LocationStatus[] = ["available", "occupied", "full", "potential", "inactive"];
const itemStatuses: ItemStatus[] = ["active", "borrowed", "broken", "lost", "archived", "deleted"];

const blankItemForm = {
  id: "",
  name: "",
  categoryId: "",
  locationId: "",
  quantity: 1,
  status: "active" as ItemStatus,
  notes: "",
  tags: "",
  aiConfidence: "",
  createdByAi: false
};

function today() {
  return new Date().toISOString();
}

export function ControlCenter({ initialSection = "dashboard" }: { initialSection?: "dashboard" | "locations" | "identify" | "inventory" }) {
  const [state, setState] = useState<InventoryState | null>(null);
  const [section, setSection] = useState(initialSection);
  const [query, setQuery] = useState("");
  const [locationForm, setLocationForm] = useState({
    id: "",
    name: "",
    parentLocationId: "",
    type: "shelf" as LocationType,
    status: "available" as LocationStatus,
    isPotential: false,
    description: ""
  });
  const [itemForm, setItemForm] = useState(blankItemForm);
  const [photoPreview, setPhotoPreview] = useState("");
  const [aiResult, setAiResult] = useState<AiClassificationResult | null>(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [isClassifying, setIsClassifying] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>("local");
  const [isSaving, setIsSaving] = useState(false);
  const [appError, setAppError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    loadInventory().then((result) => {
      setState(result.state);
      setDataSource(result.source);
    }).catch((error: unknown) => {
      setAppError(error instanceof Error ? error.message : "No se pudo cargar el inventario.");
    });
  }, []);

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }

    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const activeItems = useMemo(() => state?.items.filter((item) => item.status !== "deleted") ?? [], [state]);
  const filteredItems = useMemo(() => {
    let items = searchItems(activeItems, query);
    if (activeFilter === "unlocated") {
      items = items.filter((item) => !item.locationId);
    }
    if (activeFilter === "low-ai") {
      items = items.filter(isLowAiConfidence);
    }
    if (activeFilter.startsWith("cat:")) {
      items = items.filter((item) => item.categoryId === activeFilter.replace("cat:", ""));
    }
    if (activeFilter.startsWith("loc:")) {
      items = items.filter((item) => item.locationId === activeFilter.replace("loc:", ""));
    }
    return items;
  }, [activeFilter, activeItems, query]);

  if (!state) {
    return <p className="panel text-sm text-slate-500">{appError || "Cargando galpon..."}</p>;
  }

  const inventoryState = state;

  const summary = {
    items: inventoryState.items.filter((item) => item.active).length,
    locations: inventoryState.locations.filter((location) => location.status !== "inactive").length,
    unlocated: inventoryState.items.filter((item) => item.active && !item.locationId).length,
    lowAi: inventoryState.items.filter(isLowAiConfidence).length
  };

  async function commitLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const now = today();
    const existing = inventoryState.locations.find((location) => location.id === locationForm.id);
    const location: Location = {
      id: locationForm.id || createId("loc"),
      spaceId: inventoryState.space.id,
      parentLocationId: locationForm.parentLocationId || undefined,
      name: locationForm.name,
      type: locationForm.type,
      status: locationForm.isPotential ? "potential" : locationForm.status,
      isPotential: locationForm.isPotential,
      description: locationForm.description || undefined,
      sortOrder: existing?.sortOrder ?? inventoryState.locations.length + 1,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    };
    setIsSaving(true);
    try {
      const result = await saveLocation(inventoryState, location);
      setState(result.state);
      setDataSource(result.source);
      setLocationForm({ id: "", name: "", parentLocationId: "", type: "shelf", status: "available", isPotential: false, description: "" });
      setAppError("");
    } catch (error) {
      setAppError(error instanceof Error ? error.message : "No se pudo guardar la ubicacion.");
    } finally {
      setIsSaving(false);
    }
  }

  function editLocation(location: Location) {
    setSection("locations");
    setLocationForm({
      id: location.id,
      name: location.name,
      parentLocationId: location.parentLocationId ?? "",
      type: location.type,
      status: location.status,
      isPotential: location.isPotential,
      description: location.description ?? ""
    });
  }

  function fillItemFromAi(result: AiClassificationResult) {
    const category = findCategoryByName(inventoryState.categories, result.suggestedCategory);
    const location = findLocationByName(inventoryState.locations, result.suggestedLocation);
    setItemForm({
      ...blankItemForm,
      name: result.suggestedName,
      categoryId: category?.id ?? "",
      locationId: location?.id ?? "",
      quantity: 1,
      status: "active",
      notes: result.explanation,
      tags: result.tags.join(", "),
      aiConfidence: String(result.confidence),
      createdByAi: true
    });
  }

  async function handlePhoto(file?: File) {
    if (!file) {
      return;
    }
    setPhotoPreview(URL.createObjectURL(file));
    setIsClassifying(true);
    try {
      const result = await classifyObjectImage(file);
      setAiResult(result);
      fillItemFromAi(result);
      setAppError("");
    } catch (error) {
      setAppError(error instanceof Error ? error.message : "No se pudo clasificar el objeto.");
    } finally {
      setIsClassifying(false);
    }
  }

  async function startCamera() {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Este navegador no permite acceder a la camara desde esta pagina.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      setCameraStream(stream);
    } catch {
      setCameraError("No se pudo habilitar la camara. Revisar permisos del navegador.");
    }
  }

  function stopCamera() {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  async function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      return;
    }

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("No se pudo capturar la foto desde la camara.");
      return;
    }

    context.drawImage(video, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) {
      setCameraError("No se pudo preparar la foto para identificar el objeto.");
      return;
    }

    const file = new File([blob], `objeto-${Date.now()}.jpg`, { type: "image/jpeg" });
    await handlePhoto(file);
  }

  async function commitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const now = today();
    const existing = inventoryState.items.find((item) => item.id === itemForm.id);
    const item: Item = {
      id: itemForm.id || createId("item"),
      spaceId: inventoryState.space.id,
      categoryId: itemForm.categoryId || undefined,
      locationId: itemForm.locationId || undefined,
      name: itemForm.name,
      quantity: Number(itemForm.quantity) || 1,
      status: itemForm.status,
      notes: itemForm.notes || undefined,
      tags: itemForm.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      aiConfidence: itemForm.aiConfidence ? Number(itemForm.aiConfidence) : undefined,
      createdByAi: itemForm.createdByAi,
      active: itemForm.status === "active" || itemForm.status === "borrowed" || itemForm.status === "broken" || itemForm.status === "lost",
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      deletedAt: itemForm.status === "deleted" ? now : undefined
    };
    setIsSaving(true);
    try {
      const result = await saveItem(inventoryState, item);
      setState(result.state);
      setDataSource(result.source);
      setItemForm(blankItemForm);
      setAiResult(null);
      setPhotoPreview("");
      setSection("inventory");
      setAppError("");
    } catch (error) {
      setAppError(error instanceof Error ? error.message : "No se pudo guardar el objeto.");
    } finally {
      setIsSaving(false);
    }
  }

  function editItem(item: Item) {
    setSection("inventory");
    setItemForm({
      id: item.id,
      name: item.name,
      categoryId: item.categoryId ?? "",
      locationId: item.locationId ?? "",
      quantity: item.quantity,
      status: item.status,
      notes: item.notes ?? "",
      tags: item.tags.join(", "),
      aiConfidence: item.aiConfidence ? String(item.aiConfidence) : "",
      createdByAi: item.createdByAi
    });
  }

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden">
        {appError && <div className="mb-4 rounded-3xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{appError}</div>}
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <p className="label">Espacio activo</p>
            <h1 className="mt-2 text-4xl font-bold tracking-normal text-slate-950 sm:text-5xl">{inventoryState.space.name}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">{inventoryState.space.description}</p>
            <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              Persistencia: {dataSource === "api" ? "API + PostgreSQL" : "Local de desarrollo"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 xl:justify-end">
            <button className="btn-primary" onClick={() => setSection("identify")}>
              Identificar objeto
            </button>
            <button className="btn-secondary" onClick={() => setSection("inventory")}>
              Ver inventario
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Objetos activos" value={summary.items} detail="En inventario" tone="bg-slate-900 text-white" />
          <SummaryCard label="Ubicaciones" value={summary.locations} detail="Mapeadas" tone="bg-sky-50 text-sky-900" />
          <SummaryCard label="Sin ubicacion" value={summary.unlocated} detail="Pendientes" tone="bg-amber-50 text-amber-900" />
          <SummaryCard label="Baja confianza IA" value={summary.lowAi} detail="Revisar" tone="bg-rose-50 text-rose-900" />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.55fr]">
        <div className="panel">
          <label className="label" htmlFor="search">
            Donde esta...
          </label>
          <input id="search" className="field mt-3 text-base" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, etiqueta o nota" />
          {query && (
            <div className="mt-4 space-y-2">
              {filteredItems.slice(0, 5).map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-semibold text-slate-900">{item.name}</span>
                  <span className="text-slate-500">{getLocationName(inventoryState.locations, item.locationId)}</span>
                </div>
              ))}
              {filteredItems.length === 0 && <p className="text-sm text-slate-500">No encontre coincidencias.</p>}
            </div>
          )}
        </div>

        <div className="panel flex flex-col justify-between gap-4 bg-[#213f54] text-white">
          <div>
            <p className="text-sm font-semibold text-white/60">Accion rapida</p>
            <h2 className="mt-2 text-2xl font-bold">Capturar objeto nuevo</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">Abrir camara, tomar foto y confirmar la sugerencia de IA antes de guardar.</p>
          </div>
          <button className="inline-flex items-center justify-center rounded-full bg-[#f1d66b] px-5 py-3 text-sm font-bold text-[#213f54]" onClick={() => setSection("identify")}>
            Abrir camara
          </button>
        </div>
      </section>

      <div className="panel flex gap-2 overflow-x-auto p-2">
        {[
          ["dashboard", "Mapa"],
          ["locations", "Ubicaciones"],
          ["identify", "Identificar"],
          ["inventory", "Inventario"]
        ].map(([key, label]) => (
          <button key={key} className={section === key ? "btn-primary whitespace-nowrap py-2.5" : "btn-secondary whitespace-nowrap border-transparent py-2.5 shadow-none"} onClick={() => setSection(key as typeof section)}>
            {label}
          </button>
        ))}
      </div>

      {section === "dashboard" && (
        <section className="panel space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="label">Mapa operativo</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">Ubicaciones del galpon</h2>
            </div>
            <button className="btn-secondary" onClick={() => setSection("locations")}>
              Nueva ubicacion
            </button>
          </div>
          <LocationMap locations={inventoryState.locations} items={inventoryState.items} />
        </section>
      )}

      {section === "locations" && (
        <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <form className="panel space-y-4" onSubmit={commitLocation}>
            <div>
              <p className="label">ABM de ubicaciones</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">{locationForm.id ? "Editar ubicacion" : "Nueva ubicacion"}</h2>
            </div>
            <input className="field" required placeholder="Nombre" value={locationForm.name} onChange={(event) => setLocationForm({ ...locationForm, name: event.target.value })} />
            <select className="field" value={locationForm.parentLocationId} onChange={(event) => setLocationForm({ ...locationForm, parentLocationId: event.target.value })}>
              <option value="">Sin padre</option>
              {inventoryState.locations
                .filter((location) => location.id !== locationForm.id)
                .map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select className="field" value={locationForm.type} onChange={(event) => setLocationForm({ ...locationForm, type: event.target.value as LocationType })}>
                {locationTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <select className="field" value={locationForm.status} onChange={(event) => setLocationForm({ ...locationForm, status: event.target.value as LocationStatus })}>
                {locationStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
            <label className="soft-panel flex items-center gap-3 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={locationForm.isPotential} onChange={(event) => setLocationForm({ ...locationForm, isPotential: event.target.checked })} />
              Marcar como ubicacion potencial
            </label>
            <textarea className="field min-h-28" placeholder="Descripcion" value={locationForm.description} onChange={(event) => setLocationForm({ ...locationForm, description: event.target.value })} />
            <button className="btn-primary w-full" type="submit">
              Guardar ubicacion
            </button>
          </form>

          <div className="space-y-3">
            {inventoryState.locations.map((location) => {
              const count = inventoryState.items.filter((item) => item.locationId === location.id && item.active).length;
              return (
                <div key={location.id} className="panel p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="icon-tile">{location.name.slice(0, 1).toUpperCase()}</span>
                      <div>
                        <p className="font-semibold text-slate-950">{location.name}</p>
                        <p className="text-xs text-slate-500">
                          {location.type} - padre: {getLocationName(inventoryState.locations, location.parentLocationId)} - {count} objetos
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={location.status} />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="btn-secondary py-2" onClick={() => editLocation(location)}>
                      Editar
                    </button>
                    <button
                      className="btn-danger py-2"
                      onClick={() => {
                        const message = count > 0 ? "La ubicacion tiene objetos. La desactivo para no perder referencias." : "Ubicacion desactivada.";
                        alert(message);
                        setIsSaving(true);
                        deactivateLocation(inventoryState, location.id)
                          .then((result) => {
                            setState(result.state);
                            setDataSource(result.source);
                            setAppError("");
                          })
                          .catch((error: unknown) => {
                            setAppError(error instanceof Error ? error.message : "No se pudo desactivar la ubicacion.");
                          })
                          .finally(() => setIsSaving(false));
                      }}
                    >
                      {isSaving ? "Guardando" : "Desactivar"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {section === "identify" && (
        <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="panel space-y-4">
            <div>
              <p className="label">Camara</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">Identificar objeto</h2>
            </div>
            {!cameraStream ? (
              <div className="soft-panel space-y-4">
                <div className="aspect-video rounded-[24px] border border-dashed border-slate-300 bg-white" />
                <button className="btn-primary w-full" type="button" onClick={startCamera}>
                  Habilitar camara
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <video ref={videoRef} className="aspect-video w-full rounded-[24px] bg-slate-950 object-cover" autoPlay playsInline muted />
                <div className="grid grid-cols-2 gap-2">
                  <button className="btn-primary" type="button" onClick={capturePhoto} disabled={isClassifying}>
                    {isClassifying ? "Identificando..." : "Sacar foto"}
                  </button>
                  <button className="btn-secondary" type="button" onClick={stopCamera}>
                    Apagar camara
                  </button>
                </div>
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
            {cameraError && <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{cameraError}</p>}
            {photoPreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="Preview del objeto" className="aspect-video w-full rounded-[24px] object-cover" />
            )}
            {aiResult && (
              <div className="rounded-3xl bg-sky-50 p-4 text-sm text-sky-950">
                <p className="font-semibold">{aiResult.suggestedName}</p>
                <p className="mt-1 leading-6">{aiResult.explanation}</p>
                <p className="mt-2 font-semibold">Confianza: {Math.round(aiResult.confidence * 100)}%</p>
                {aiResult.confidence < 0.7 && <p className="mt-1 text-amber-800">Revisar: la confianza de IA es baja.</p>}
              </div>
            )}
          </div>
          <ItemForm state={inventoryState} itemForm={itemForm} setItemForm={setItemForm} commitItem={commitItem} isSaving={isSaving} />
        </section>
      )}

      {section === "inventory" && (
        <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <ItemForm state={inventoryState} itemForm={itemForm} setItemForm={setItemForm} commitItem={commitItem} isSaving={isSaving} />
          <div className="space-y-3">
            <div className="panel p-3">
              <select className="field" value={activeFilter} onChange={(event) => setActiveFilter(event.target.value)}>
                <option value="all">Todos</option>
                <option value="unlocated">Sin ubicacion</option>
                <option value="low-ai">Baja confianza IA</option>
                {inventoryState.categories.map((category) => (
                  <option key={category.id} value={`cat:${category.id}`}>
                    Categoria: {category.name}
                  </option>
                ))}
                {inventoryState.locations.map((location) => (
                  <option key={location.id} value={`loc:${location.id}`}>
                    Ubicacion: {location.name}
                  </option>
                ))}
              </select>
            </div>

            {filteredItems.map((item) => (
              <article key={item.id} className="panel p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <span className="icon-tile shrink-0">{item.name.slice(0, 1).toUpperCase()}</span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-950">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {getCategoryName(inventoryState.categories, item.categoryId)} - {getLocationName(inventoryState.locations, item.locationId)} - cantidad {item.quantity}
                      </p>
                      {item.tags.length > 0 && <p className="mt-2 text-xs text-slate-400">{item.tags.join(", ")}</p>}
                      {isLowAiConfidence(item) && <p className="mt-2 text-sm font-semibold text-amber-800">Revisar clasificacion IA</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link className="btn-secondary py-2" href={`/items/${item.id}`}>
                      Ver
                    </Link>
                    <button className="btn-secondary py-2" onClick={() => editItem(item)}>
                      Editar
                    </button>
                    <button
                      className="btn-danger py-2"
                      onClick={() => {
                        setIsSaving(true);
                        archiveItem(inventoryState, item.id)
                          .then((result) => {
                            setState(result.state);
                            setDataSource(result.source);
                            setAppError("");
                          })
                          .catch((error: unknown) => {
                            setAppError(error instanceof Error ? error.message : "No se pudo archivar el objeto.");
                          })
                          .finally(() => setIsSaving(false));
                      }}
                    >
                      {isSaving ? "Guardando" : "Archivar"}
                    </button>
                  </div>
                </div>
                <details className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-slate-700">Detalle e historial</summary>
                  <p className="mt-2 text-slate-500">{item.notes || "Sin notas."}</p>
                  <div className="mt-2 space-y-1">
                    {inventoryState.movements
                      .filter((movement) => movement.itemId === item.id)
                      .map((movement) => (
                        <p key={movement.id} className="text-xs text-slate-500">
                          {new Date(movement.createdAt).toLocaleString("es-AR")}: {getLocationName(inventoryState.locations, movement.fromLocationId)} a {getLocationName(inventoryState.locations, movement.toLocationId)}
                        </p>
                      ))}
                  </div>
                </details>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SummaryCard({ label, value, detail, tone }: { label: string; value: number; detail: string; tone: string }) {
  return (
    <div className={`rounded-3xl p-4 ${tone}`}>
      <p className="text-xs font-semibold uppercase tracking-normal opacity-70">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-sm opacity-70">{detail}</p>
    </div>
  );
}

function ItemForm({
  state,
  itemForm,
  setItemForm,
  commitItem,
  isSaving = false
}: {
  state: InventoryState;
  itemForm: typeof blankItemForm;
  setItemForm: (value: typeof blankItemForm) => void;
  commitItem: (event: FormEvent<HTMLFormElement>) => void;
  isSaving?: boolean;
}) {
  return (
    <form className="panel space-y-4" onSubmit={commitItem}>
      <div>
        <p className="label">Inventario</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-950">{itemForm.id ? "Editar objeto" : "Guardar objeto"}</h2>
      </div>
      <input className="field" required placeholder="Nombre" value={itemForm.name} onChange={(event) => setItemForm({ ...itemForm, name: event.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="field" value={itemForm.categoryId} onChange={(event) => setItemForm({ ...itemForm, categoryId: event.target.value })}>
          <option value="">Sin categoria</option>
          {state.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select className="field" value={itemForm.locationId} onChange={(event) => setItemForm({ ...itemForm, locationId: event.target.value })}>
          <option value="">Sin ubicacion</option>
          {state.locations
            .filter((location) => location.status !== "inactive")
            .map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="field" type="number" min={1} value={itemForm.quantity} onChange={(event) => setItemForm({ ...itemForm, quantity: Number(event.target.value) })} />
        <select className="field" value={itemForm.status} onChange={(event) => setItemForm({ ...itemForm, status: event.target.value as ItemStatus })}>
          {itemStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>
      <input className="field" placeholder="Etiquetas separadas por coma" value={itemForm.tags} onChange={(event) => setItemForm({ ...itemForm, tags: event.target.value })} />
      <textarea className="field min-h-28" placeholder="Notas" value={itemForm.notes} onChange={(event) => setItemForm({ ...itemForm, notes: event.target.value })} />
      {itemForm.createdByAi && <div className="rounded-3xl bg-amber-50 p-4 text-sm text-amber-900">Sugerido por IA. El usuario debe confirmar o corregir antes de guardar.</div>}
      <button className="btn-primary w-full" type="submit" disabled={isSaving}>
        {isSaving ? "Guardando..." : "Guardar en inventario"}
      </button>
    </form>
  );
}
