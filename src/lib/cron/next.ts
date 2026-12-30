import type { FieldSets, Restricted } from './parse';

export function nextRuns(sets: FieldSets, restricted: Restricted, now: Date = new Date(), count = 5): Date[] {
  const cursor = new Date(now);
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const deadline = new Date(now);
  deadline.setFullYear(deadline.getFullYear() + 5);

  const bothDayRestricted = restricted.dom && restricted.dow;
  const results: Date[] = [];

  while (results.length < count && cursor <= deadline) {
    if (!sets.month.has(cursor.getMonth() + 1)) {
      cursor.setDate(1);
      cursor.setHours(0, 0, 0, 0);
      cursor.setMonth(cursor.getMonth() + 1);
      continue;
    }

    const domMatch = sets.dom.has(cursor.getDate());
    const dowMatch = sets.dow.has(cursor.getDay());
    const dayMatch = bothDayRestricted ? domMatch || dowMatch : domMatch && dowMatch;
    if (!dayMatch) {
      cursor.setHours(0, 0, 0, 0);
      cursor.setDate(cursor.getDate() + 1);
      continue;
    }

    if (!sets.hour.has(cursor.getHours())) {
      cursor.setMinutes(0, 0);
      cursor.setHours(cursor.getHours() + 1);
      continue;
    }

    if (!sets.minute.has(cursor.getMinutes())) {
      cursor.setMinutes(cursor.getMinutes() + 1, 0);
      continue;
    }

    results.push(new Date(cursor));
    cursor.setMinutes(cursor.getMinutes() + 1, 0);
  }

  return results;
}
