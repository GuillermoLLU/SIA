import { relojDe } from './ayudantes-reloj.js';

const columna = (C, k, antigua, i) => (C[k] ? C[k][i] : C[antigua]?.[i] ?? 0);

const colaDeAbierta = (m, i, atendida) => (m.OPEN[i] && m.C.lm?.[i] >= 0 ? Math.max(m.SNAP - Math.max(m.C.lm[i], atendida), 0) : 0);

const finDe = (m, i) => (m.C.res[i] >= 0 ? Math.max(m.C.res[i], m.C.rep[i]) : m.OPEN[i] ? m.SNAP : null);

const trasLaAtencion = (m, i, atendida, fin) => {
  const cola = colaDeAbierta(m, i, atendida), sit = m.DIMS.sit.get(i), resto = fin - atendida;
  const tesc = Math.min(columna(m.C, 'aPv', 'tPv', i) + (sit === 3 ? cola : 0), resto);
  const tpc = Math.min(columna(m.C, 'aPc', 'tPc', i) + (sit === 4 ? cola : 0), resto - tesc);
  return { tan: resto - tesc - tpc, tesc, tpc, resto };
};

const sinAtender = (tatt) => ({ tatt, tan: 0, tesc: 0, tpc: 0, ttr: tatt });

export const tramosDe = (m) => {
  const reloj = relojDe(m);
  return (i) => {
    const fin = finDe(m, i), rep = m.C.rep[i], fa = m.C.fa ? m.C.fa[i] : m.C.ip[i];
    if (fin == null) return null;
    if (fa < 0 || rep + fa >= fin) return sinAtender(reloj(i, rep, fin));
    const { resto, ...despues } = trasLaAtencion(m, i, rep + fa, fin), tatt = reloj(i, rep, rep + fa);
    return { tatt, ...despues, ttr: tatt + resto };
  };
};
