import { describe, expect, it } from 'vitest';
import { TOOLS, filterTools } from './tools';

describe('filterTools', () => {
  it('returns every tool for an empty query', () => {
    expect(filterTools(TOOLS, '')).toEqual([...TOOLS]);
    expect(filterTools(TOOLS, '   ')).toEqual([...TOOLS]);
  });

  it('matches by name case-insensitively', () => {
    expect(filterTools(TOOLS, 'QR').map((tool) => tool.route)).toEqual(['qr']);
  });

  it('matches by description', () => {
    expect(filterTools(TOOLS, 'comprimir').map((tool) => tool.route)).toContain('pdf-compress');
  });

  it('matches by group name', () => {
    expect(filterTools(TOOLS, 'documentos')).toHaveLength(3);
    expect(filterTools(TOOLS, 'texto').map((tool) => tool.route)).toEqual(['qr', 'base64']);
  });

  it('returns nothing when no tool matches', () => {
    expect(filterTools(TOOLS, 'zzzzz')).toEqual([]);
  });
});
