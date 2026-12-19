import { describe, expect, it } from 'vitest';
import {
  applyRangeSelection,
  canExport,
  createPagesForSource,
  duplicatePage,
  exportPages,
  movePage,
  parseRange,
  referencedSourceIds,
  removePage,
  rotatePage,
  selectAll,
  toggleSelection,
  type PageRef,
} from './model';

function ids() {
  let next = 0;
  return () => `p${++next}`;
}

function workspace(): PageRef[] {
  const makeId = ids();
  const a = createPagesForSource('a', 2, makeId);
  const b = createPagesForSource('b', 3, makeId);
  return [...a, ...b];
}

describe('pdf page model', () => {
  it('adds pages for multiple files in input order', () => {
    const pages = workspace();
    expect(pages.map((p) => `${p.sourceId}:${p.pageIndex}`)).toEqual([
      'a:0',
      'a:1',
      'b:0',
      'b:1',
      'b:2',
    ]);
  });

  it('moves page 3 before page 1', () => {
    const pages = workspace();
    const moved = movePage(pages, 2, 0);
    expect(moved.map((p) => `${p.sourceId}:${p.pageIndex}`)).toEqual([
      'b:0',
      'a:0',
      'a:1',
      'b:1',
      'b:2',
    ]);
    expect(pages[0]?.id).toBe('p1');
  });

  it('ignores out-of-range moves', () => {
    const pages = workspace();
    expect(movePage(pages, -1, 0)).toEqual(pages);
    expect(movePage(pages, 0, 99)).toEqual(pages);
  });

  it('rotates in multiples of 90 degrees', () => {
    const pages = workspace();
    const id = pages[0]!.id;
    let rotated = rotatePage(pages, id, 90);
    expect(rotated[0]?.rotation).toBe(90);
    rotated = rotatePage(rotated, id, 90);
    rotated = rotatePage(rotated, id, 90);
    expect(rotated[0]?.rotation).toBe(270);
    rotated = rotatePage(rotated, id, 90);
    expect(rotated[0]?.rotation).toBe(0);
  });

  it('duplicates a page next to it while sharing the source', () => {
    const pages = workspace();
    const id = pages[0]!.id;
    const duplicated = duplicatePage(pages, id, () => 'copy');
    expect(duplicated).toHaveLength(pages.length + 1);
    expect(duplicated[1]).toEqual({ id: 'copy', sourceId: 'a', pageIndex: 0, rotation: 0 });
    expect(duplicated[0]).toEqual(pages[0]);
    expect(duplicated[2]?.id).toBe(pages[1]?.id);
  });

  it('deletes pages and keeps the rest', () => {
    const pages = workspace();
    const removed = removePage(pages, pages[2]!.id);
    expect(removed).toHaveLength(4);
    expect(removed.some((p) => p.id === pages[2]!.id)).toBe(false);
  });

  it('toggles and selects all', () => {
    const pages = workspace();
    let selected = new Set<string>();
    selected = toggleSelection(selected, pages[0]!.id);
    expect(selected.has(pages[0]!.id)).toBe(true);
    selected = toggleSelection(selected, pages[0]!.id);
    expect(selected.size).toBe(0);
    expect(selectAll(pages).size).toBe(5);
  });

  it('parses ranges and applies them to the workspace', () => {
    expect(parseRange('2-4', 5)).toEqual([1, 2, 3]);
    expect(parseRange('4-2, 5', 5)).toEqual([1, 2, 3, 4]);
    expect(parseRange('0, 6, x, 2', 5)).toEqual([1]);
    const pages = workspace();
    const selected = applyRangeSelection(pages, '2-4');
    expect([...selected]).toEqual([pages[1]!.id, pages[2]!.id, pages[3]!.id]);
  });

  it('computes export order and disables empty selections', () => {
    const pages = workspace();
    const selected = new Set([pages[3]!.id, pages[1]!.id]);
    expect(exportPages(pages, selected).map((p) => p.id)).toEqual([pages[1]!.id, pages[3]!.id]);
    expect(canExport(pages, selected)).toBe(true);
    expect(canExport(pages, new Set())).toBe(false);
    expect(canExport([], new Set(['x']))).toBe(false);
  });

  it('reports referenced sources for cleanup', () => {
    const pages = workspace().filter((p) => p.sourceId === 'a');
    expect([...referencedSourceIds(pages)]).toEqual(['a']);
  });
});
