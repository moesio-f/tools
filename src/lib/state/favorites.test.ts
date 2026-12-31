import { describe, expect, it } from 'vitest';
import { parseStoredList, pushRecent, serializeList, toggleFavorite } from './favorites';

describe('parseStoredList', () => {
  it('returns an empty list for missing or corrupt storage', () => {
    expect(parseStoredList(null)).toEqual([]);
    expect(parseStoredList('not json')).toEqual([]);
    expect(parseStoredList(JSON.stringify({ value: 'qr' }))).toEqual([]);
  });

  it('keeps known routes and drops unknown or repeated ones', () => {
    const raw = JSON.stringify({ value: ['qr', 'nope', 'qr', 'cron', 42], savedAt: 1 });
    expect(parseStoredList(raw)).toEqual(['qr', 'cron']);
  });

  it('round-trips serializeList output', () => {
    expect(parseStoredList(serializeList(['pdf', 'http']))).toEqual(['pdf', 'http']);
  });
});

describe('toggleFavorite', () => {
  it('adds and removes a route', () => {
    expect(toggleFavorite(['qr'], 'cron')).toEqual(['qr', 'cron']);
    expect(toggleFavorite(['qr', 'cron'], 'qr')).toEqual(['cron']);
  });
});

describe('pushRecent', () => {
  it('puts the newest first without duplicates', () => {
    expect(pushRecent(['qr', 'base64'], 'base64')).toEqual(['base64', 'qr']);
  });

  it('caps the list', () => {
    const routes = ['qr', 'base64', 'pdf', 'http', 'cron'] as const;
    const next = pushRecent([...routes], 'pdf-compress');
    expect(next).toHaveLength(5);
    expect(next[0]).toBe('pdf-compress');
    expect(next).not.toContain('cron');
  });
});
