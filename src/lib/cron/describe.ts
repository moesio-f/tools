import { FIELDS, type FieldId, type FieldSets, type Restricted } from './parse';

const MONTH_NAMES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const WEEKDAY_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const WEEKDAY_SHORT_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const WEEKDAY_PLURAL = [
  'aos domingos', 'às segundas-feiras', 'às terças-feiras',
  'às quartas-feiras', 'às quintas-feiras', 'às sextas-feiras', 'aos sábados',
];

function sorted(set: Set<number>): number[] {
  return [...set].sort((a, b) => a - b);
}

function isFull(id: FieldId, set: Set<number>): boolean {
  const def = FIELDS.find((f) => f.id === id);
  return def !== undefined && set.size === def.max - def.min + 1;
}

function first(values: readonly number[]): number {
  return values[0] ?? 0;
}

function last(values: readonly number[]): number {
  return values[values.length - 1] ?? first(values);
}

function isContiguous(values: number[]): boolean {
  let prev: number | null = null;
  for (const v of values) {
    if (prev !== null && v !== prev + 1) return false;
    prev = v;
  }
  return true;
}

function stepOf(values: number[]): number | null {
  if (values.length < 2) return null;
  let prev: number | null = null;
  let diff: number | null = null;
  for (const v of values) {
    if (prev !== null) {
      const d = v - prev;
      if (diff === null) diff = d;
      else if (d !== diff) return null;
    }
    prev = v;
  }
  return diff !== null && diff >= 2 ? diff : null;
}

function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} e ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

function hourClause(values: number[]): string {
  if (values.length === 1) return `às ${first(values)}h`;
  const step = stepOf(values);
  if (step !== null && first(values) === 0) return `a cada ${step} horas`;
  if (isContiguous(values)) return `das ${first(values)}h às ${last(values)}h`;
  if (step !== null) return `a cada ${step} horas, das ${first(values)}h às ${last(values)}h`;
  return `às ${joinList(values.map((v) => `${v}h`))}`;
}

function timeClause(sets: FieldSets): string {
  const minutes = sorted(sets.minute);
  const hours = sorted(sets.hour);
  const minuteFull = isFull('minute', sets.minute);
  const hourFull = isFull('hour', sets.hour);
  const minuteStep = stepOf(minutes);

  if (minuteFull && hourFull) return 'a cada minuto';
  if (minuteFull) return `a cada minuto, ${hourClause(hours)}`;

  if (minutes.length === 1) {
    const m = first(minutes);
    if (!hourFull && hours.length === 1) {
      const hh = first(hours);
      return m === 0 ? `às ${hh}h` : `às ${hh}h${String(m).padStart(2, '0')}`;
    }
    if (hourFull) return `no minuto ${m} de cada hora`;
    return `no minuto ${m}, ${hourClause(hours)}`;
  }

  if (minuteStep !== null && first(minutes) === 0) {
    const base = `a cada ${minuteStep} minutos`;
    return hourFull ? base : `${base}, ${hourClause(hours)}`;
  }

  const base = `nos minutos ${joinList(minutes.map(String))}`;
  return hourFull ? base : `${base}, ${hourClause(hours)}`;
}

function domClause(values: number[]): string {
  if (values.length === 1) return `no dia ${first(values)}`;
  const step = stepOf(values);
  if (isContiguous(values)) return `nos dias ${first(values)} a ${last(values)}`;
  if (step !== null && first(values) === 1) return `a cada ${step} dias do mês`;
  return `nos dias ${joinList(values.map(String))}`;
}

function monthClause(values: number[]): string {
  const names = values.map((v) => MONTH_NAMES[v - 1] ?? `${v}`);
  if (isContiguous(values) && values.length > 1) {
    return `de ${names[0] ?? ''} a ${names[names.length - 1] ?? ''}`;
  }
  return `em ${joinList(names)}`;
}

function dowClause(values: number[]): string {
  if (values.length === 1) return WEEKDAY_PLURAL[first(values)] ?? '';
  if (isContiguous(values)) {
    return `de ${WEEKDAY_SHORT_NAMES[first(values)] ?? ''} a ${WEEKDAY_SHORT_NAMES[last(values)] ?? ''}`;
  }
  return `em ${joinList(values.map((v) => WEEKDAY_NAMES[v] ?? `${v}`))}`;
}

export interface FieldExplanation {
  id: FieldId;
  label: string;
  phrase: string;
}

function minutePhrase(values: number[]): string {
  if (values.length === 1) return `no minuto ${first(values)}`;
  const step = stepOf(values);
  if (step !== null && first(values) === 0) return `a cada ${step} minutos`;
  if (isContiguous(values)) return `de ${first(values)} a ${last(values)}`;
  if (step !== null) return `a cada ${step} minutos, de ${first(values)} a ${last(values)}`;
  return joinList(values.map(String));
}

export function describeFields(sets: FieldSets, restricted: Restricted): FieldExplanation[] {
  return FIELDS.map((def) => {
    const values = sorted(sets[def.id]);
    let phrase: string;
    if (!restricted[def.id]) {
      phrase = {
        minute: 'todos os minutos',
        hour: 'todas as horas',
        dom: 'todos os dias do mês',
        month: 'todos os meses',
        dow: 'todos os dias da semana',
      }[def.id];
    } else if (def.id === 'minute') {
      phrase = minutePhrase(values);
    } else if (def.id === 'hour') {
      phrase = hourClause(values);
    } else if (def.id === 'dom') {
      phrase = domClause(values);
    } else if (def.id === 'month') {
      phrase = monthClause(values);
    } else {
      phrase = dowClause(values);
    }
    return { id: def.id, label: def.label[0]?.toUpperCase() + def.label.slice(1), phrase };
  });
}

export function describe(sets: FieldSets, restricted: Restricted, alias?: string): string {
  const clauses = [timeClause(sets)];
  const domRestricted = restricted.dom;
  const dowRestricted = restricted.dow;

  if (domRestricted && dowRestricted) {
    clauses.push(domClause(sorted(sets.dom)), dowClause(sorted(sets.dow)));
    clauses.push('vale qualquer uma das duas condições');
  } else {
    if (domRestricted) clauses.push(domClause(sorted(sets.dom)));
    if (restricted.month) clauses.push(monthClause(sorted(sets.month)));
    if (dowRestricted) clauses.push(dowClause(sorted(sets.dow)));
  }
  if (domRestricted && dowRestricted && restricted.month) {
    clauses.splice(2, 0, monthClause(sorted(sets.month)));
  }

  const aliasSuffix = alias ? ` (${alias})` : '';
  return `Executa ${clauses.join(', ')}${aliasSuffix}.`;
}
