import type { Route } from './router.svelte';
import { parseStoredList, pushRecent, serializeList, toggleFavorite } from './favorites';

const FAVORITES_KEY = 'favorites';
const RECENTS_KEY = 'recents';

function load(key: string): Route[] {
  try {
    return parseStoredList(localStorage.getItem(key));
  } catch {
    return [];
  }
}

function save(key: string, routes: readonly Route[]): void {
  try {
    localStorage.setItem(key, serializeList(routes));
  } catch {}
}

class Favorites {
  favorites = $state<Route[]>(load(FAVORITES_KEY));
  recents = $state<Route[]>(load(RECENTS_KEY));

  toggle(route: Route): void {
    this.favorites = toggleFavorite(this.favorites, route);
    save(FAVORITES_KEY, this.favorites);
  }

  isFavorite(route: Route): boolean {
    return this.favorites.includes(route);
  }

  recordRecent(route: Route): void {
    const next = pushRecent(this.recents, route);
    if (next.join(',') === this.recents.join(',')) return;
    this.recents = next;
    save(RECENTS_KEY, next);
  }

  clearRecents(): void {
    this.recents = [];
    try {
      localStorage.removeItem(RECENTS_KEY);
    } catch {}
  }
}

export const favorites = new Favorites();
