import { describe, expect, it } from 'vitest';
import { addImages, moveImageEarlier, moveImageLater, removeImage } from './model';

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
});
