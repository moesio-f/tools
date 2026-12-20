export interface Identified {
  id: string;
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
