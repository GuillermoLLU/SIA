import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';
import { DIA } from '../compartido/constantes-tiempo.js';
import { DESPUES_DEL_PERIODO } from './constantes.js';

const resueltaEl = (m, i) => (!m.OPEN[i] && m.C.res[i] >= 0 ? m.C.res[i] : null);

export const tramosDelPeriodo = (m) => {
  const { S } = m;
  if (!m.daily()) return Array.from({ length: S.to - S.from + 1 }, (_, j) => S.from + j).map((k) => ({ label: m.monthName(k) + (k === m.LASTM ? '*' : ''), from: Math.max(m.minuteOf(k), S.d0), to: Math.min(m.minuteOf(k + 1), S.d1), f: `month:${k}` }));
  return Array.from({ length: Math.round((S.d1 - S.d0) / DIA) }, (_, j) => ({ label: m.dayName(S.d0 + j * DIA), from: S.d0 + j * DIA, to: S.d0 + (j + 1) * DIA }));
};

export const cerradoEnElPeriodo = (m) => m.bySide(m.today()).map((l) => l.filter((i) => {
  const r = resueltaEl(m, i);
  return r != null && r >= m.S.d0 && r < m.S.d1;
}));

const recibida = (m, x, u, i, r) => {
  if (m.C.rep[i] < u.from || m.C.rep[i] >= u.to) return;
  x.in++;
  if (m.OPEN[i]) x.still++;
  else x.closed++;
  if (r != null && r < u.to) x.same++;
};

const resueltaEnElTramo = (m, x, u, i, r) => {
  if (r == null || r < u.from || r >= u.to) return;
  x.out++;
  if (m.C.rep[i] < u.from) x.prev++;
};

const abiertaAlCierre = (m, x, u, i, r) => {
  if (m.C.rep[i] >= u.to || (r != null && r < u.to)) return;
  x.open++;
  if (Math.min(u.to, m.SNAP) - m.C.rep[i] > DIAS_PARA_VIEJA * DIA) x.old++;
};

const total = (filas) => {
  const suma = filas.reduce((a, x) => ({ in: a.in + x.in, closed: a.closed + x.closed, still: a.still + x.still, same: a.same + x.same, out: a.out + x.out, prev: a.prev + x.prev }), { in: 0, closed: 0, still: 0, same: 0, out: 0, prev: 0 });
  const ultima = filas[filas.length - 1];
  return { ...suma, open: ultima.open, old: ultima.old };
};

const libroDeUnLado = (m, lista, tramos) => {
  const filas = tramos.map(() => ({ in: 0, closed: 0, still: 0, same: 0, out: 0, prev: 0, open: 0, old: 0 }));
  for (const i of lista) {
    const r = resueltaEl(m, i);
    tramos.forEach((u, j) => { recibida(m, filas[j], u, i, r); resueltaEnElTramo(m, filas[j], u, i, r); abiertaAlCierre(m, filas[j], u, i, r); });
  }
  return [...filas, total(filas)];
};

export const libroMayor = (m, filas) => {
  const porLado = m.bySide(filas), tramos = tramosDelPeriodo(m), fin = tramos[tramos.length - 1].to;
  if (fin <= m.SNAP) tramos.push({ label: DESPUES_DEL_PERIODO, from: fin, to: Infinity, after: true });
  return { tramos, porLado: [0, 1].map((k) => libroDeUnLado(m, porLado[k], tramos)), porDias: m.daily() };
};
