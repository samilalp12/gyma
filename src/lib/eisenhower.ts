import type { HeatCell, HeatLevel } from '../components/Heatmap';
import type { ISODate, Task } from '../db/types';
import { todayISO } from './date';
import type { AppData } from './metrics';

export type Quadrant = 1 | 2 | 3 | 4;

/** Ç1 önemli+acil · Ç2 önemli+acil değil · Ç3 önemsiz+acil · Ç4 önemsiz+acil değil */
export function quadrant(t: Pick<Task, 'important' | 'urgent'>): Quadrant {
  const i = !!t.important;
  const u = !!t.urgent;
  return i && u ? 1 : i ? 2 : u ? 3 : 4;
}

export const QUADRANT_INFO: Record<Quadrant, { short: string; label: string }> = {
  1: { short: 'Ç1', label: 'Önemli · acil — hemen yap' },
  2: { short: 'Ç2', label: 'Önemli · acil değil — planla, ilerle' },
  3: { short: 'Ç3', label: 'Önemsiz · acil — kısa tut / devret' },
  4: { short: 'Ç4', label: 'Önemsiz · acil değil — bırak' },
};

export const isQ2 = (t: Task) => quadrant(t) === 2;

export function isValidRange(start: string, end: string) {
  return !!start && !!end && end > start;
}

/** İşin tamamlandığı gün: tarihli işte atandığı gün, tarihsiz işte bitirildiği gün. */
export function completedOn(t: Task): ISODate | null {
  if (!t.done) return null;
  if (t.date) return t.date;
  return t.doneAt ? todayISO(new Date(t.doneAt)) : null;
}

/** tarih → o gün tamamlanan işler (tarihsiz işler dahil) */
export function doneTasksByDay(data: AppData): Map<ISODate, Task[]> {
  const out = new Map<ISODate, Task[]>();
  const add = (t: Task) => {
    const d = completedOn(t);
    if (!d) return;
    const list = out.get(d);
    if (list) list.push(t);
    else out.set(d, [t]);
  };
  for (const list of data.tasksByDate.values()) list.forEach(add);
  data.backlog.forEach(add);
  return out;
}

/**
 * Heatmap: o gün tamamlanan tüm işler (her çeyrek).
 * 0 = boş · 1 = açık · 2 = orta · 3+ = koyu. Tooltip'te işler çeyrekleriyle listelenir.
 */
export function importantCell(data: AppData) {
  const byDay = doneTasksByDay(data);
  return (date: string): HeatCell | null => {
    const done = byDay.get(date) ?? [];
    if (done.length === 0) return null;
    const level: HeatLevel = done.length === 1 ? 2 : done.length === 2 ? 3 : 4;
    const lines = done.slice(0, 6).map((t) => `${QUADRANT_INFO[quadrant(t)].short} · ${t.title}`);
    if (done.length > 6) lines.push(`+${done.length - 6} iş daha`);
    lines.push(`Toplam ${done.length} iş`);
    return { level, label: lines.join('\n') };
  };
}
