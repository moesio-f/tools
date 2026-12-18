export type ThemeName = 'light' | 'dark';

// index.html reads this key before first paint; keep both in sync.
const CACHE_KEY = 'theme';

function storedTheme(): ThemeName | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const value = (JSON.parse(raw) as { value?: unknown } | null)?.value;
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeTheme(value: ThemeName): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ value, savedAt: Date.now() }));
  } catch {
    // Storage unavailable: run without persistence.
  }
}

class Theme {
  /** The user's choice; null follows the OS. */
  private stored = $state<ThemeName | null>(storedTheme());
  private osDark = $state(false);

  constructor() {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    this.osDark = mq.matches;
    mq.addEventListener('change', () => (this.osDark = mq.matches));
  }

  get current(): ThemeName {
    return this.stored ?? (this.osDark ? 'dark' : 'light');
  }

  toggle() {
    const next = this.current === 'dark' ? 'light' : 'dark';
    // Set the attribute first so anything reacting to `current` reads the new tokens.
    document.documentElement.dataset.theme = next;
    this.stored = next;
    writeTheme(next);
  }
}

export const theme = new Theme();
