export const ROUTES = ['base64', 'qr', 'pdf', 'pdf-compress', 'images-to-pdf', 'http', 'cron'] as const;

export type Route = (typeof ROUTES)[number];

export function parseHash(hash: string): Route | '' {
  const path = hash.replace(/^#\/?/, '').split('?')[0] ?? '';
  return (ROUTES as readonly string[]).includes(path) ? (path as Route) : '';
}

class Router {
  route = $state<Route | ''>('');

  constructor() {
    if (typeof window === 'undefined') return;
    this.sync();
    window.addEventListener('hashchange', () => this.sync());
  }

  get page(): Route | 'home' {
    return this.route || 'home';
  }

  private sync() {
    this.route = parseHash(location.hash);
  }
}

export const router = new Router();

export function href(route: Route | '' = ''): string {
  return route ? `#/${route}` : '#/';
}
