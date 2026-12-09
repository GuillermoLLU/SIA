import { horasDe, mttrDe } from '../compartido/ayudantes-mttr.js';
import { JIRA_ABIERTO } from './constantes.js';

const jiraSinResolver = (m, i) => m.C.tes[i] < 0 && m.C.the[i] >= 0 && !!(m.C.fl[i] & JIRA_ABIERTO || m.OPEN[i]);

const tescEnMarcha = (m, i) => jiraSinResolver(m, i) && !!m.OPEN[i];

const media = (lista, valor) => {
  const v = lista.map(valor).filter((x) => x >= 0);
  return { n: v.length, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
};

export const tescDe = (m, i) => {
  const { C } = m, tes = C.tes[i];
  const v = tes >= 0 ? tes : jiraSinResolver(m, i) ? Math.max(m.SNAP - C.rep[i] - C.the[i], 0) : -1;
  return v >= 0 && !m.OPEN[i] && C.res[i] >= 0 ? Math.min(v, Math.max(C.res[i] - C.rep[i] - Math.max(C.the[i], 0), 0)) : v;
};

export const tiemposDeEscalado = (m, lista) => ({
  n: lista.length, the: media(lista, (i) => m.C.the[i]), tes: media(lista, (i) => tescDe(m, i)), tsr: media(lista, (i) => m.C.tsr[i]),
  total: media(lista, (i) => horasDe(m, i)), jiraOpen: lista.filter((i) => tescEnMarcha(m, i)).length,
});

export const idmttrDelGrupo = (m, todas, lista) => {
  const fuera = new Set(lista), base = mttrDe(m, todas), resto = mttrDe(m, todas.filter((i) => !fuera.has(i)));
  return base.mttr == null || resto.mttr == null ? null : base.mttr - resto.mttr;
};
