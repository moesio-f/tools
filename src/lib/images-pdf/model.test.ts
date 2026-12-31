import { describe, expect, it } from 'vitest';
import {
  addImages,
  applyRangeSelection,
  canExport,
  duplicateImage,
  exportImages,
  moveImage,
  moveImageEarlier,
  moveImageLater,
  removeImage,
  rotateImage,
  selectAll,
  toggleSelection,
} from './model';

const item = (id: string) => ({ id });

describe('image list operations', () => {
  it('adds images in order without mutating the input list', () => {
    const list = [item('a')];
    const next = addImages(list, [item('b'), item('c')]);
    expect(next.map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
    expect(list.map((entry) => entry.id)).toEqual(['a']);
  });

  it('removes by id and ignores unknown ids', () => {
    const list = [item('a'), item('b'), item('c')];
    expect(removeImage(list, 'b').map((entry) => entry.id)).toEqual(['a', 'c']);
    expect(removeImage(list, 'z').map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('moves an image earlier within bounds', () => {
    const list = [item('a'), item('b'), item('c')];
    expect(moveImageEarlier(list, 'c').map((entry) => entry.id)).toEqual(['a', 'c', 'b']);
    expect(moveImageEarlier(list, 'a').map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
    expect(moveImageEarlier(list, 'missing').map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('moves an image later within bounds', () => {
    const list = [item('a'), item('b'), item('c')];
    expect(moveImageLater(list, 'a').map((entry) => entry.id)).toEqual(['b', 'a', 'c']);
    expect(moveImageLater(list, 'c').map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
    expect(moveImageLater(list, 'missing').map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('handles empty lists and singleton moves', () => {
    expect(addImages([], [])).toEqual([]);
    expect(removeImage([], 'a')).toEqual([]);
    expect(moveImageEarlier([], 'a')).toEqual([]);
    expect(moveImageLater([], 'a')).toEqual([]);
    expect(moveImageEarlier([item('a')], 'a').map((entry) => entry.id)).toEqual(['a']);
    expect(moveImageLater([item('a')], 'a').map((entry) => entry.id)).toEqual(['a']);
  });

  it('moves an image to an arbitrary position', () => {
    const list = [item('a'), item('b'), item('c')];
    expect(moveImage(list, 2, 0).map((entry) => entry.id)).toEqual(['c', 'a', 'b']);
    expect(moveImage(list, 0, 2).map((entry) => entry.id)).toEqual(['b', 'c', 'a']);
    expect(moveImage(list, -1, 0).map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
    expect(moveImage(list, 0, 3).map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('rotates an image in 90 degree steps', () => {
    const list = [{ id: 'a', rotation: 0 as const }];
    expect(rotateImage(list, 'a')[0]?.rotation).toBe(90);
    expect(rotateImage(rotateImage(list, 'a'), 'a')[0]?.rotation).toBe(180);
    expect(rotateImage([{ id: 'a', rotation: 270 as const }], 'a')[0]?.rotation).toBe(0);
    expect(rotateImage(list, 'missing')).toEqual(list);
  });

  it('duplicates an image after the original', () => {
    const list = [item('a'), item('b')];
    const next = duplicateImage(list, 'a', (entry) => ({ id: `${entry.id}-copy` }));
    expect(next.map((entry) => entry.id)).toEqual(['a', 'a-copy', 'b']);
    expect(duplicateImage(list, 'missing', (entry) => entry)).toEqual(list);
  });

  it('toggles, selects all, and applies ranges to selections', () => {
    const list = [item('a'), item('b'), item('c'), item('d')];
    expect([...toggleSelection(new Set(['a']), 'a')]).toEqual([]);
    expect([...toggleSelection(new Set(['a']), 'b')]).toEqual(['a', 'b']);
    expect([...selectAll(list)]).toEqual(['a', 'b', 'c', 'd']);
    expect([...applyRangeSelection(list, '2-3, 1')]).toEqual(['a', 'b', 'c']);
    expect([...applyRangeSelection(list, '9')]).toEqual([]);
  });

  it('exports only selected images in list order', () => {
    const list = [item('a'), item('b'), item('c')];
    const selected = new Set(['c', 'a']);
    expect(exportImages(list, selected).map((entry) => entry.id)).toEqual(['a', 'c']);
    expect(canExport(list, selected)).toBe(true);
    expect(canExport(list, new Set())).toBe(false);
  });
});
