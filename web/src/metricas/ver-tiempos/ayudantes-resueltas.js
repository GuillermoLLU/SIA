import { acumular, hastaEscalar, recuento, resultado } from './ayudantes-tramos.js';
import { ANTERIOR, CERRADA_ANTES_QUE_JIRA, ESCALADA, JIRA_ABIERTO, MAL_ESCALADA } from './constantes.js';

const porQueFuera = (C, i, the) => {
  if (the === ANTERIOR) return 'previous';
  if (C.fl[i] & MAL_ESCALADA) return 'bad';
  if (C.fl[i] & JIRA_ABIERTO) return 'jiraOpen';
  return C.fl[i] & CERRADA_ANTES_QUE_JIRA ? 'early' : 'none';
};

const escalada = (C, i, r) => {
  const jira = [C.the?.[i] ?? -1, C.tes?.[i] ?? -1, C.tcr?.[i] ?? -1];
  if (jira.some((x) => x < 0)) {
    r.out[porQueFuera(C, i, jira[0])]++;
    return;
  }
  const antes = hastaEscalar(C, i, jira[0]);
  acumular(r.escd, [antes[0], antes[1], antes[2], antes[3] + jira[1], jira[2]]);
  r.nEsc++;
};

const sinEscalar = (C, i, r) => {
  const ttr = Math.max(C.res[i] - C.rep[i], 0), espera = C.tPv[i] + C.tPo[i];
  acumular(r.plain, [Math.max(ttr - C.tI[i] - C.tPc[i] - espera, C.tA[i]), C.tI[i], C.tPc[i], espera]);
  r.nPlain++;
};

export const fasesDeLasResueltas = (m, filas) => {
  const r = recuento();
  for (const i of filas.filter((j) => m.C.res[j] >= 0 && !m.OPEN[j])) {
    if (m.C.fl[i] & ESCALADA) escalada(m.C, i, r);
    else sinEscalar(m.C, i, r);
  }
  return resultado(r);
};

export const tiempoDeUnaResuelta = (m, i) => {
  const C = m.C;
  return [Math.max(Math.max(C.res[i] - C.rep[i], 0) - C.tI[i] - C.tPc[i] - C.tPv[i] - C.tPo[i], C.tA[i]), C.tI[i], C.tPc[i], C.tPv[i], C.tPo[i]];
};
