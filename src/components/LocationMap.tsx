"use client";

import { buildLocationTree, type LocationNode } from "@/lib/location-tree";
import { getLocationName } from "@/services/locations";
import type { Item, Location } from "@/types/domain";
import { StatusBadge } from "./StatusBadge";

function LocationBranch({ node, items, depth = 0 }: { node: LocationNode; items: Item[]; depth?: number }) {
  const locationItems = items.filter((item) => item.locationId === node.id && item.active);

  return (
    <li className="border-l border-slate-200 pl-3" style={{ marginLeft: depth ? 12 : 0 }}>
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="icon-tile">{node.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <p className="font-semibold text-slate-900">{node.name}</p>
              <p className="text-xs text-slate-500">
                {node.type} - {locationItems.length} objeto{locationItems.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <p className="hidden text-xs font-semibold text-slate-400 sm:block">Orden {node.sortOrder}</p>
            <StatusBadge status={node.status} />
          </div>
        </div>
        {locationItems.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {locationItems.slice(0, 4).map((item) => (
              <span key={item.id} className="chip">
                {item.name}
              </span>
            ))}
          </div>
        )}
      </div>
      {node.children.length > 0 && (
        <ul className="mt-2 space-y-2">
          {node.children.map((child) => (
            <LocationBranch key={child.id} node={child} items={items} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function LocationMap({ locations, items }: { locations: Location[]; items: Item[] }) {
  const tree = buildLocationTree(locations.filter((location) => location.status !== "inactive"));

  if (tree.length === 0) {
    return <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">Todavia no hay ubicaciones activas.</p>;
  }

  return (
    <ul className="space-y-3">
      {tree.map((node) => (
        <LocationBranch key={node.id} node={node} items={items} />
      ))}
    </ul>
  );
}

export function ItemLocationLine({ locations, locationId }: { locations: Location[]; locationId?: string }) {
  return <span>{getLocationName(locations, locationId)}</span>;
}
