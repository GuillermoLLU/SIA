import { TURNOS } from './constantes.js';

export const porTipoDeTurno = (m, l, slots) => {
  const by = slots.map(() => []), w = m.shiftWork(l);
  for (const i of l) by[m.STYPE[i]].push(i);
  return by.map((li, t) => ({ ...m.stats(li), perTurn: slots[t] ? li.length / slots[t] : null, worked: w[t].turns, resTurn: w[t].turns ? w[t].resolved / w[t].turns : null, people: w[t].people, perPerson: w[t].perPerson }));
};

export const porHora = (m, l, at) => {
  const v = new Array(24).fill(0);
  for (const i of l) {
    const t = at(i);
    if (t != null) v[m.clock(t)[1]]++;
  }
  return v;
};

export const quedaParaElSiguiente = (m, T, cos) => {
  const carried = cos.map((k) => m.carry(T[k]));
  return TURNOS.flatMap((sn, j) => cos.map((k) => ({ label: sn, k, f: `tu:${j}`, v: carried[cos.indexOf(k)][j].map((v, x) => v + carried[cos.indexOf(k)][j + 3][x]) })));
};

export const relojSemanal = (m, lista, at) => {
  const hh = Array.from({ length: 7 }, () => new Array(24).fill(0));
  for (const i of lista) {
    const t = at(i);
    if (t != null) { const [d, h] = m.clock(t); hh[d][h]++; }
  }
  return { hh, max: Math.max(1, ...hh.flat()) };
};
