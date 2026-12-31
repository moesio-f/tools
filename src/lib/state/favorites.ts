import { ROUTES, type Route } from './router.svelte';

export const MAX_RECENTS = 5;

export function parseStoredList(raw: string | null): Route[] {
  if (!raw) return [];
  let value: unknown;
  try {
    value = (JSON.parse(raw) as { value?: unknown } | null)?.value;
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  const valid = new Set<string>(ROUTES);
  const seen = new Set<Route>();
  const routes: Route[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string' || !valid.has(entry) || seen.has(entry as Route)) continue;
    seen.add(entry as Route);
    routes.push(entry as Route);
  }
  return routes;
}

export function serializeList(routes: readonly Route[]): string {
  return JSON.stringify({ value: [...routes], savedAt: Date.now() });
}

export function toggleFavorite(favorites: readonly Route[], route: Route): Route[] {
  return favorites.includes(route)
    ? favorites.filter((item) => item !== route)
    : [...favorites, route];
}

export function pushRecent(recents: readonly Route[], route: Route): Route[] {
  return [route, ...recents.filter((item) => item !== route)].slice(0, MAX_RECENTS);
}
