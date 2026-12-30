import { describe, expect, it } from 'vitest';
import { nextRuns } from './next';
import { parseExpression, type ParseResult } from './parse';

function runs(expr: string, now: Date, count = 5): Date[] {
  const parsed: ParseResult = parseExpression(expr);
  if (!parsed.ok) throw new Error(parsed.error);
  return nextRuns(parsed.sets, parsed.restricted, now, count);
}

describe('cron next runs', () => {
  it('lists the next quarter hours strictly after now', () => {
    const result = runs('*/15 * * * *', new Date(2026, 0, 5, 9, 14, 30));
    expect(result.map((d) => [d.getHours(), d.getMinutes()])).toEqual([
      [9, 15], [9, 30], [9, 45], [10, 0], [10, 15],
    ]);
  });

  it('skips a run at the current minute', () => {
    const result = runs('15 * * * *', new Date(2026, 0, 5, 9, 15, 0), 1);
    expect(result[0]?.getHours()).toBe(10);
  });

  it('finds the next leap day', () => {
    const result = runs('0 0 29 2 *', new Date(2025, 0, 1), 1);
    expect([result[0]?.getFullYear(), result[0]?.getMonth(), result[0]?.getDate()]).toEqual([2028, 1, 29]);
  });

  it('returns empty for an impossible date', () => {
    expect(runs('0 0 31 4 *', new Date(2026, 0, 1))).toEqual([]);
  });

  it('applies the dom/dow OR rule', () => {
    const result = runs('0 0 15 * 1', new Date(2026, 0, 5, 0, 0, 1), 3);
    expect(result.map((d) => d.getDate())).toEqual([12, 15, 19]);
  });

  it('rolls over month boundary', () => {
    const result = runs('0 0 1 * *', new Date(2026, 0, 31, 12, 0), 2);
    expect(result.map((d) => [d.getMonth(), d.getDate()])).toEqual([[1, 1], [2, 1]]);
  });
});
