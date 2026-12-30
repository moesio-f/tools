import { describe, expect, it } from 'vitest';
import { parseExpression, type ParseResult } from './parse';

function sets(result: ParseResult) {
  if (!result.ok) throw new Error(result.error);
  return result.sets;
}

describe('cron parse', () => {
  it('parses steps, ranges, and lists', () => {
    const parsed = sets(parseExpression('*/15 9-17/2 1,15 * 1-5'));
    expect(parsed.minute).toEqual(new Set([0, 15, 30, 45]));
    expect(parsed.hour).toEqual(new Set([9, 11, 13, 15, 17]));
    expect(parsed.dom).toEqual(new Set([1, 15]));
    expect(parsed.month.size).toBe(12);
    expect(parsed.dow).toEqual(new Set([1, 2, 3, 4, 5]));
  });

  it('normalizes Sunday 7 to 0', () => {
    expect(sets(parseExpression('0 0 * * 7')).dow).toEqual(new Set([0]));
    expect(sets(parseExpression('0 0 * * 5-7')).dow).toEqual(new Set([5, 6, 0]));
  });

  it('parses names case-insensitively', () => {
    const parsed = sets(parseExpression('0 9 * JAN-MAR mon-fri'));
    expect(parsed.month).toEqual(new Set([1, 2, 3]));
    expect(parsed.dow).toEqual(new Set([1, 2, 3, 4, 5]));
  });

  it('expands aliases', () => {
    expect(sets(parseExpression('@daily'))).toEqual(sets(parseExpression('0 0 * * *')));
    expect(sets(parseExpression('@hourly'))).toEqual(sets(parseExpression('0 * * * *')));
    expect(sets(parseExpression('@weekly')).dow).toEqual(new Set([0]));
    expect(sets(parseExpression('@monthly')).dom).toEqual(new Set([1]));
    expect(sets(parseExpression('@yearly')).month).toEqual(new Set([1]));
  });

  it('flags restricted fields by set size', () => {
    const result = parseExpression('0 9 * * 1-5');
    if (!result.ok) throw new Error(result.error);
    expect(result.restricted).toEqual({
      minute: true, hour: true, dom: false, month: false, dow: true,
    });
    expect(parseExpression('* * 1-31 * *').ok && (parseExpression('* * 1-31 * *') as { restricted: Record<string, boolean> }).restricted.dom).toBe(false);
  });

  it('rejects wrong field count', () => {
    const result = parseExpression('* * * *');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('5 campos');
  });

  it('rejects out-of-range value naming the field', () => {
    const result = parseExpression('61 * * * *');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('minuto');
  });

  it('rejects zero step', () => {
    expect(parseExpression('*/0 * * * *').ok).toBe(false);
  });

  it('rejects reversed range and unknown names', () => {
    expect(parseExpression('0 17-9 * * *').ok).toBe(false);
    expect(parseExpression('0 9 * FOO *').ok).toBe(false);
  });
});
