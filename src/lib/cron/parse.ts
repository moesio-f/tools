export type FieldId = 'minute' | 'hour' | 'dom' | 'month' | 'dow';

export interface FieldDef {
  id: FieldId;
  label: string;
  min: number;
  max: number;
  parseMax: number;
  names?: Readonly<Record<string, number>>;
  chipLabels?: readonly string[];
}

const MONTH_NAMES: readonly string[] = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];
const WEEKDAY_NAMES: readonly string[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const FIELDS: readonly FieldDef[] = [
  { id: 'minute', label: 'minuto', min: 0, max: 59, parseMax: 59 },
  { id: 'hour', label: 'hora', min: 0, max: 23, parseMax: 23 },
  { id: 'dom', label: 'dia do mês', min: 1, max: 31, parseMax: 31 },
  {
    id: 'month',
    label: 'mês',
    min: 1,
    max: 12,
    parseMax: 12,
    names: Object.fromEntries(MONTH_NAMES.map((name, i) => [name, i + 1])),
    chipLabels: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  },
  {
    id: 'dow',
    label: 'dia da semana',
    min: 0,
    max: 6,
    parseMax: 7,
    names: Object.fromEntries(WEEKDAY_NAMES.map((name, i) => [name, i])),
    chipLabels: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  },
];

export type FieldSets = Record<FieldId, Set<number>>;
export type Restricted = Record<FieldId, boolean>;

export type ParseResult =
  | { ok: true; sets: FieldSets; restricted: Restricted; alias?: string }
  | { ok: false; error: string };

const ALIASES: Readonly<Record<string, string>> = {
  '@hourly': '0 * * * *',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@weekly': '0 0 * * 0',
  '@monthly': '0 0 1 * *',
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
};

function normalize(value: number, def: FieldDef): number {
  return def.id === 'dow' ? value % 7 : value;
}

function parseValue(token: string, def: FieldDef): number | null {
  if (/^\d+$/.test(token)) {
    const value = Number(token);
    return value >= def.min && value <= def.parseMax ? value : null;
  }
  const named = def.names?.[token.toUpperCase()];
  return named === undefined ? null : named;
}

function parseField(text: string, def: FieldDef): Set<number> | string {
  const values = new Set<number>();
  for (const element of text.split(',')) {
    const [baseRaw, stepText, ...extra] = element.split('/');
    const base = baseRaw ?? '';
    const invalid = `Valor inválido no campo ${def.label}: "${element}".`;
    if (!element || extra.length > 0) return invalid;

    let step = 1;
    if (stepText !== undefined) {
      if (!/^\d+$/.test(stepText) || Number(stepText) < 1) {
        return `Passo inválido no campo ${def.label}: "${element}".`;
      }
      step = Number(stepText);
    }

    let lo: number;
    let hi: number;
    if (base === '*') {
      lo = def.min;
      hi = def.max;
    } else if (base.includes('-')) {
      const bounds = base.split('-');
      if (bounds.length !== 2) return invalid;
      const a = parseValue(bounds[0] ?? '', def);
      const b = parseValue(bounds[1] ?? '', def);
      if (a === null || b === null || a > b) return invalid;
      lo = a;
      hi = b;
    } else {
      const value = parseValue(base, def);
      if (value === null) return invalid;
      lo = value;
      hi = stepText === undefined ? value : def.max;
    }

    for (let v = lo; v <= hi; v += step) values.add(normalize(v, def));
  }
  return values.size > 0 ? values : `Valor inválido no campo ${def.label}: "${text}".`;
}

export function parseExpression(input: string): ParseResult {
  const trimmed = input.trim();
  const alias = ALIASES[trimmed.toLowerCase()];
  const expanded = alias ?? trimmed;
  const parts = expanded === '' ? [] : expanded.split(/\s+/);
  if (parts.length !== 5) {
    return {
      ok: false,
      error: `Expressão inválida: são esperados 5 campos (minuto hora dia-do-mês mês dia-da-semana), recebidos ${parts.length}.`,
    };
  }

  const sets = {} as FieldSets;
  const restricted = {} as Restricted;
  for (const [i, def] of FIELDS.entries()) {
    const parsed = parseField(parts[i] ?? '', def);
    if (typeof parsed === 'string') return { ok: false, error: parsed };
    sets[def.id] = parsed;
    restricted[def.id] = parsed.size < def.max - def.min + 1;
  }
  return alias ? { ok: true, sets, restricted, alias: trimmed.toLowerCase() } : { ok: true, sets, restricted };
}
