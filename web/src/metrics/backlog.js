import { isEscalated } from './model.js';
import { isLate } from './rules.js';
import { DIA as DAY } from '../metricas/compartido/constantes-tiempo.js';
import { slotOf, kindOf, startOf } from './shifts.js';
import { DIAS_PARA_VIEJA as OLD_DAYS } from '../metricas/compartido/constantes-reglas.js';

export const isOld = (m) => (i) => m.SNAP - m.C.rep[i] > OLD_DAYS * DAY;
export const late = (m) => (i) => isLate(m.OPEN[i], m.C.ip[i], m.SLA[m.C.pr[i]], m.SNAP - m.C.rep[i]);
export const escalated = (m) => (i) => isEscalated(m.C, i);


// El backlog al acabar cada uno de los n días desde d0 (minutos desde BASE): cuántas de `list` estaban abiertas. Una
// issue está abierta desde su apertura hasta que se resuelve; una cancelada sin resolver, hasta su último cambio; una
// abierta aún, hasta hoy. Se cuenta de una pasada, sumando donde entra y restando donde sale.
export const backlogByDay = (m, list, d0, n) => {
  const { C, OPEN } = m, diff = new Int32Array(n + 1), at = (t) => Math.min(Math.max(Math.floor((t - d0) / DAY), 0), n);
  for (const i of list) {
    const end = C.res[i] >= 0 ? C.res[i] : OPEN[i] ? Infinity : C.lm[i] >= 0 ? C.lm[i] : C.rep[i];
    const a = at(C.rep[i]), b = end === Infinity ? n : at(end);
    if (a < b) { diff[a]++; diff[b]--; }
  }
  const out = new Array(n);
  for (let j = 0, run = 0; j < n; j++) out[j] = (run += diff[j]);
  return out;
};

// Entrantes frente a atendidas, cada uno de los n días desde d0 (minutos desde BASE): cuántas de `list` se abrieron
// ese día (inc) y, de esas, cuántas se atendieron el mismo día en que entraron: pasaron a Resuelta (res), a Pendiente
// de proveedor (ven) o a Pendiente de cliente (cli), por los días que guarda el bridge (dataset.js: eR, eV, eC; sin
// ellos, a cero). Cada una cuenta una vez, en lo más avanzado que le pasó ese día (resuelta, luego proveedor, luego
// cliente): lo atendido nunca pasa de lo que entró. Y, aparte, lo atendido del backlog (bkl): las que entraron antes y
// ese día pasaron a Resuelta, a Pendiente de proveedor o a Pendiente de cliente (solo los tipos de `kinds`: lo que se
// mira), una vez por issue y día.
export const flowByDay = (m, list, d0, n, kinds = ['res', 'ven', 'cli']) => {
  const { C } = m, day0 = Math.floor(d0 / DAY), zero = () => new Array(n).fill(0);
  const out = { inc: zero(), res: zero(), ven: zero(), cli: zero(), bkl: zero() };
  for (const i of list) {
    const d = Math.floor(C.rep[i] / DAY), j = d - day0, R = C.eR?.[i] || [], V = C.eV?.[i] || [], K = C.eC?.[i] || [];
    const acted = [...(kinds.includes('res') ? R : []), ...(kinds.includes('ven') ? V : []), ...(kinds.includes('cli') ? K : [])];
    for (const e of new Set(acted)) { const je = e - day0; if (e > d && je >= 0 && je < n) out.bkl[je]++; }
    if (j < 0 || j >= n) continue;
    out.inc[j]++;
    if (R.includes(d)) out.res[j]++;
    else if (V.includes(d)) out.ven[j]++;
    else if (K.includes(d)) out.cli[j]++;
  }
  return out;
};

// Lo mismo, de unos tipos de turno (kinds: 0 mañana, 1 tarde, 2 noche; shifts.js), juntos, cada uno de los n días desde d0: cuántas
// de `list` entraron en ese turno (inc) y, de esas, cuántas se atendieron en el mismo turno en que entraron (res, ven,
// cli: por los turnos que guarda el bridge, dataset.js sR/sV/sC; cada una, una vez, en lo más avanzado). Cada turno
// cuenta en el día en que empieza (la noche del lunes, de 23 a 7, es del lunes). Sin lo del backlog (bkl, a cero).
export const flowByShift = (m, list, d0, n, kinds) => {
  const want = new Set(kinds);
  const { C } = m, day0 = Math.floor(d0 / DAY), zero = () => new Array(n).fill(0);
  const out = { inc: zero(), res: zero(), ven: zero(), cli: zero(), bkl: zero() };
  for (const i of list) {
    const s = slotOf(C.rep[i]);
    if (!want.has(kindOf(s))) continue;
    const j = Math.floor(startOf(s) / DAY) - day0;
    if (j < 0 || j >= n) continue;
    out.inc[j]++;
    if (C.sR?.[i]?.includes(s)) out.res[j]++;
    else if (C.sV?.[i]?.includes(s)) out.ven[j]++;
    else if (C.sC?.[i]?.includes(s)) out.cli[j]++;
  }
  return out;
};

// La línea de tendencia de una serie (mínimos cuadrados): valor en el primer punto (a) y cuánto sube o baja por punto
// (b). Con menos de dos puntos, plana.
export const trendOf = (v) => {
  const n = v.length;
  if (n < 2) return { a: v[0] ?? 0, b: 0 };
  const mx = (n - 1) / 2, my = v.reduce((s, y) => s + y, 0) / n;
  let sxy = 0, sxx = 0;
  v.forEach((y, x) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
  const b = sxy / sxx;
  return { a: my - b * mx, b };
};
