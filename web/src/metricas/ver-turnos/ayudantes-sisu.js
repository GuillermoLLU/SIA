import { DIA } from '../compartido/constantes-tiempo.js';
import { ACABAN_EN_SISU, EMPIEZAN_EN_SISU, MINIMO_DE_ACCIONES } from './constantes.js';

const laborable = (m, dia) => m.clock(dia * DIA)[0] < 5;

const siguienteLaborable = (m, dia) => {
  let d = dia + 1;
  while (!laborable(m, d)) d++;
  return d;
};

const numeroDeTurno = (s) => s.day * 2 + s.k;

const siguienteTurno = (m, s) => (s.k === 0 ? { day: s.day, k: 1 } : { day: siguienteLaborable(m, s.day), k: 0 });

export const turnoDeSisu = (m, t) => {
  const day = Math.floor(t / DIA), min = t - day * DIA;
  if (!laborable(m, day)) return { day: siguienteLaborable(m, day), k: 0, out: true };
  if (min < EMPIEZAN_EN_SISU[0]) return { day, k: 0, out: true };
  if (min < EMPIEZAN_EN_SISU[1]) return { day, k: 0, out: false };
  if (min < ACABAN_EN_SISU[1]) return { day, k: 1, out: false };
  return { day: siguienteLaborable(m, day), k: 0, out: true };
};

export const finDelTurno = (s) => s.day * DIA + ACABAN_EN_SISU[s.k];

export const turnosDeSisuEn = (m, d0, d1) => {
  let n = 0;
  for (let d = Math.floor(d0 / DIA), fin = Math.ceil(d1 / DIA); d < fin; d++) if (laborable(m, d)) n++;
  return [n, n];
};

export const loQueSeQuedaEnSisu = (m, lista) => {
  const salida = [[0, 0, 0, 0], [0, 0, 0, 0]];
  for (const i of lista) {
    const s = turnoDeSisu(m, m.C.rep[i]), fila = salida[s.k];
    if (m.C.ip[i] < 0) { fila[3]++; continue; }
    const t = m.C.rep[i] + m.C.ip[i];
    fila[t < finDelTurno(s) ? 0 : t < finDelTurno(siguienteTurno(m, s)) ? 1 : 2]++;
  }
  return salida;
};

const accionesPorTurno = (m, lista) => {
  const turnos = new Map(), { C } = m;
  const accion = (t, p, resuelta) => {
    const s = turnoDeSisu(m, t), no = numeroDeTurno(s);
    if (!turnos.has(no)) turnos.set(no, { k: s.k, people: new Map(), resolved: 0 });
    const w = turnos.get(no);
    w.people.set(p, (w.people.get(p) || 0) + 1);
    if (resuelta) w.resolved++;
  };
  for (const i of lista) {
    if (C.ip[i] >= 0) accion(C.rep[i] + C.ip[i], C.as[i], false);
    if (!m.OPEN[i] && C.res[i] >= 0) accion(C.res[i], C.as[i], true);
  }
  return turnos;
};

export const trabajoEnSisu = (m, lista) => {
  const salida = Array.from({ length: 2 }, () => ({ turns: 0, resolved: 0, active: 0, activeActions: 0 }));
  for (const w of accionesPorTurno(m, lista).values()) {
    const o = salida[w.k];
    o.turns++; o.resolved += w.resolved;
    for (const v of w.people.values()) if (v >= MINIMO_DE_ACCIONES) { o.active++; o.activeActions += v; }
  }
  return salida.map((o) => ({ ...o, people: o.turns ? o.active / o.turns : null, perPerson: o.active ? o.activeActions / o.active : null }));
};
