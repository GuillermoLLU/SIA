import { DIA } from '../compartido/constantes-tiempo.js';
import { MS_POR_MINUTO } from './constantes.js';
import { fechaCorta } from '../compartido/ayudantes-formato.js';

const periodLabel = (m) => `${fechaCorta(m.BASE + m.S.d0 * MS_POR_MINUTO)} – ${fechaCorta(m.BASE + (m.S.d1 - 1) * MS_POR_MINUTO)}`;

const daysLabel = (m) => {
  const n = Math.round((m.S.d1 - m.S.d0) / DIA);
  return `${n} ${n === 1 ? 'día' : 'días'}`;
};

const monthEnd = (m, k) => Math.min(m.minuteOf(k + 1), m.END_D);

export const periodSummary = (m) => `${periodLabel(m)} · ${daysLabel(m)}`;

export const sideDay = (m, side) => (side === 'from' ? m.S.d0 : m.S.d1 - DIA);

export const pickMonth = (m, side, k) => {
  const { d0, d1 } = m.S;
  if (side === 'from') {
    const a = m.minuteOf(k);
    return [a, d1 > a ? d1 : monthEnd(m, k)];
  }
  const b = monthEnd(m, k);
  return [d0 < b ? d0 : m.minuteOf(k), b];
};

export const wholeMonth = (m, k) => [m.minuteOf(k), monthEnd(m, k)];

export const pickDay = (m, side, day) => {
  const { d0, d1 } = m.S, k = m.monthAt(day);
  if (side === 'from') return [day, d1 > day ? d1 : monthEnd(m, k)];
  return [d0 <= day ? d0 : m.minuteOf(k), day + DIA];
};

export const shiftYear = (m, k, dir) => Math.min(m.LASTM, Math.max(m.monthAt(m.MIN_D), k + 12 * dir));
