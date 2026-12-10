import { minutosDeTrabajo } from './ayudantes-horario.js';
import { finDelTurno, turnoDeSisu, turnosDeSisuEn } from './ayudantes-sisu.js';

const media = (v) => (v.length ? v.reduce((x, y) => x + y, 0) / v.length : null);

export const turnosDelPeriodo = (m) => turnosDeSisuEn(m, m.S.d0, Math.min(m.S.d1, m.SNAP));

export const turnoQueLaRecibe = (m, i) => turnoDeSisu(m, m.C.rep[i]).k;

export const cifrasDeSisu = (m, l, k, slots) => {
  const { C } = m, dow0 = new Date(m.BASE).getUTCDay(), trabajo = (a, b) => minutosDeTrabajo(a, b, dow0);
  const st = m.stats(l), turno = (i) => turnoDeSisu(m, C.rep[i]), empezadas = l.filter((i) => C.ip[i] >= 0), resueltas = l.filter((i) => !m.OPEN[i] && C.res[i] >= 0);
  return {
    n: l.length, perTurn: slots[k] ? l.length / slots[k] : null, sla: st.sla,
    inShift: empezadas.length ? empezadas.filter((i) => C.rep[i] + C.ip[i] < finDelTurno(turno(i))).length / empezadas.length : null,
    resInShift: resueltas.length ? resueltas.filter((i) => C.res[i] < finDelTurno(turno(i))).length / resueltas.length : null,
    ip: media(empezadas.map((i) => trabajo(C.rep[i], C.rep[i] + C.ip[i]))), avg: media(resueltas.map((i) => trabajo(C.rep[i], C.res[i]))), resolved: resueltas.length,
  };
};
