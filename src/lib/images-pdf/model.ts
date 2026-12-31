export interface Identified {
  id: string;
}

export type Rotation = 0 | 90 | 180 | 270;

export interface Rotatable extends Identified {
  rotation: Rotation;
}

export function addImages<T extends Identified>(list: readonly T[], items: readonly T[]): T[] {
  return [...list, ...items];
}

export function removeImage<T extends Identified>(list: readonly T[], id: string): T[] {
  return list.filter((item) => item.id !== id);
}

function swap<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const item = next[from];
  const other = next[to];
  if (!item || !other) return next;
  next[from] = other;
  next[to] = item;
  return next;
}

export function moveImageEarlier<T extends Identified>(list: readonly T[], id: string): T[] {
  const index = list.findIndex((item) => item.id === id);
  if (index <= 0) return [...list];
  return swap(list, index, index - 1);
}

export function moveImageLater<T extends Identified>(list: readonly T[], id: string): T[] {
  const index = list.findIndex((item) => item.id === id);
  if (index === -1 || index >= list.length - 1) return [...list];
  return swap(list, index, index + 1);
}

export function moveImage<T extends Identified>(
  list: readonly T[],
  from: number,
  to: number,
): T[] {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) {
    return [...list];
  }
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (!item) return next;
  next.splice(to, 0, item);
  return next;
}

export function rotateImage<T extends Rotatable>(
  list: readonly T[],
  id: string,
  delta = 90,
): T[] {
  return list.map((item) => {
    if (item.id !== id) return item;
    const next = (((item.rotation + delta) % 360) + 360) % 360;
    return { ...item, rotation: next as Rotation };
  });
}

export function duplicateImage<T extends Identified>(
  list: readonly T[],
  id: string,
  clone: (item: T) => T,
): T[] {
  const index = list.findIndex((item) => item.id === id);
  const original = list[index];
  if (index === -1 || !original) return [...list];
  const next = [...list];
  next.splice(index + 1, 0, clone(original));
  return next;
}

export function toggleSelection(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function selectAll(items: readonly Identified[]): Set<string> {
  return new Set(items.map((item) => item.id));
}

export function parseRange(input: string, max: number): number[] {
  const result = new Set<number>();
  for (const raw of input.split(',')) {
    const part = raw.trim();
    if (!part) continue;
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) continue;
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1 || start > max || end > max) continue;
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    for (let image = low; image <= high; image++) result.add(image - 1);
  }
  return [...result].sort((a, b) => a - b);
}

export function applyRangeSelection(items: readonly Identified[], input: string): Set<string> {
  const indices = parseRange(input, items.length);
  const selected = new Set<string>();
  for (const index of indices) {
    const item = items[index];
    if (item) selected.add(item.id);
  }
  return selected;
}

export function exportImages<T extends Identified>(
  items: readonly T[],
  selected: ReadonlySet<string>,
): T[] {
  return items.filter((item) => selected.has(item.id));
}

export function canExport(items: readonly Identified[], selected: ReadonlySet<string>): boolean {
  return items.some((item) => selected.has(item.id));
}
