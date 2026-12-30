import { describe, expect, it } from 'vitest';
import { describe as describeCron, describeFields } from './describe';
import { parseExpression, type ParseResult } from './parse';

function text(result: ParseResult): string {
  if (!result.ok) throw new Error(result.error);
  return describeCron(result.sets, result.restricted, result.alias);
}

describe('cron describe', () => {
  it('describes every minute', () => {
    expect(text(parseExpression('* * * * *'))).toContain('a cada minuto');
  });

  it('describes weekday morning', () => {
    const phrase = text(parseExpression('0 9 * * 1-5'));
    expect(phrase).toContain('9h');
    expect(phrase).toContain('segunda');
    expect(phrase).toContain('sexta');
  });

  it('named months', () => {
    const phrase = text(parseExpression('0 9 * JAN-MAR *'));
    expect(phrase).toContain('janeiro');
    expect(phrase).toContain('março');
  });

  it('stepped ranges', () => {
    const phrase = text(parseExpression('*/15 9-17 * * *'));
    expect(phrase).toContain('a cada 15 minutos');
    expect(phrase).toContain('9h');
    expect(phrase).toContain('17h');
  });

  it('states the dom/dow OR rule', () => {
    const phrase = text(parseExpression('0 0 15 * 1'));
    expect(phrase).toContain('15');
    expect(phrase).toContain('segunda');
    expect(phrase).toContain('qualquer uma das duas');
  });

  it('explains each field separately', () => {
    const parsed = parseExpression('*/15 9-17 * JAN-MAR MON-FRI');
    if (!parsed.ok) throw new Error(parsed.error);
    const fields = describeFields(parsed.sets, parsed.restricted);
    expect(fields.map((f) => f.label)).toEqual(['Minuto', 'Hora', 'Dia do mês', 'Mês', 'Dia da semana']);
    expect(fields[0]?.phrase).toContain('a cada 15 minutos');
    expect(fields[1]?.phrase).toContain('9h');
    expect(fields[2]?.phrase).toContain('todos os dias');
    expect(fields[3]?.phrase).toContain('janeiro');
    expect(fields[4]?.phrase).toContain('segunda');
  });

  it('shows the alias', () => {
    expect(text(parseExpression('@daily'))).toContain('@daily');
  });
});
