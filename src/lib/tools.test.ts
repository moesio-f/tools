import { describe, expect, it } from 'vitest';
import { GROUPS, TOOLS, filterTools, planMobileNav } from './tools';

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

describe('planMobileNav', () => {
  it('keeps every group visible when there are four or fewer', () => {
    const plan = planMobileNav(GROUPS);
    expect(plan.visible).toEqual(GROUPS);
    expect(plan.overflow).toEqual([]);
  });

  it('moves the trailing groups into overflow above four groups', () => {
    const groups = Array.from({ length: 6 }, (_, index) => ({ id: `group-${index}` }));
    const plan = planMobileNav(groups);
    expect(plan.visible.map((group) => group.id)).toEqual(['group-0', 'group-1', 'group-2']);
    expect(plan.overflow.map((group) => group.id)).toEqual(['group-3', 'group-4', 'group-5']);
  });

  it('returns empty lists for no groups', () => {
    expect(planMobileNav([])).toEqual({ visible: [], overflow: [] });
  });
});
