import type { Location } from "@/types/domain";

export type LocationNode = Location & { children: LocationNode[] };

export function buildLocationTree(locations: Location[]): LocationNode[] {
  const nodes = new Map<string, LocationNode>();

  for (const location of locations) {
    nodes.set(location.id, { ...location, children: [] });
  }

  const roots: LocationNode[] = [];

  for (const node of nodes.values()) {
    if (node.parentLocationId && nodes.has(node.parentLocationId)) {
      nodes.get(node.parentLocationId)?.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortNodes = (items: LocationNode[]) => {
    items.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    items.forEach((item) => sortNodes(item.children));
  };

  sortNodes(roots);
  return roots;
}
