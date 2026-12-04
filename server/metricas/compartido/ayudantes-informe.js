import { workMinutes } from './horario-sisu.js';
import { key } from './texto.js';
import { W_COLS } from './constantes-informe.js';

export const own = (s) => Buffer.from(s, 'utf8').toString('utf8');

export const dictionary = () => {
  const index = new Map([['', 0]]), values = [''];
  const id = (s) => { let i = index.get(s); if (i === undefined) { s = own(s); i = values.length; index.set(s, i); values.push(s); } return i; };
  return { id, values };
};

export const daysOf = (mins) => [...new Set(mins.filter((t) => t >= 0).map((t) => Math.floor(t / 1440)))];

export const slotsOf = (mins) => [...new Set(mins.filter((t) => t >= 0).map((t) => Math.floor((t - 420) / 480)))];

export const centreNames = (pairs) => {
  const areas = new Map();
  for (const [centre, area] of pairs) {
    if (!area) continue;
    const byKey = areas.get(centre) || areas.set(centre, new Map()).get(centre), k = key(area);
    const w = byKey.get(k) || byKey.set(k, new Map()).get(k);
    w.set(area, (w.get(area) || 0) + 1);
  }
  const spelling = (w) => [...w].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  return pairs.map(([centre, area]) => {
    const byKey = areas.get(centre);
    return area && byKey.size > 1 ? `${centre} ${spelling(byKey.get(key(area)))}` : centre;
  });
};

export const hoursOf = (dow0) => (spans) => {
  const out = { tAw: 0, tIw: 0, tPcw: 0, tPvw: 0, tPow: 0 };
  for (const [a, b, kind] of spans) out[W_COLS[kind]] += workMinutes(a, b, dow0);
  return out;
};

export const afterAttention = (spans, from, dow0) => {
  const out = { aPv: 0, aPc: 0, aPvw: 0, aPcw: 0 };
  for (const [a, b, kind] of spans) {
    if (kind !== 'vendor' && kind !== 'client') continue;
    const x = Math.max(a, from), k = kind === 'vendor' ? 'aPv' : 'aPc';
    out[k] += Math.max(b - x, 0);
    out[`${k}w`] += workMinutes(x, b, dow0);
  }
  return out;
};
