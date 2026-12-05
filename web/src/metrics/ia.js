import { tipoDeIa as iaKind } from '../metricas/compartido/ayudantes-ia.js';
import { IA_CON_FALLO as IA_FAIL, IA_OK, RESUELTA_POR_LA_IA as IA_SOLVED, SIN_IA as IA_NONE } from '../metricas/compartido/constantes-ia.js';

export const IA_NAMES = ['Revisada OK', 'Con fallo', 'Sin revisar', 'Sin IA'];

export const iaStats = (list, C) => {
  let ia = 0, solved = 0, ok = 0, fail = 0;
  const users = new Set(), people = new Set();
  for (const i of list) {
    if (C.as[i]) people.add(C.as[i]);
    const k = iaKind(C.fl[i]);
    if (k === IA_NONE) continue;
    ia++;
    if (C.as[i]) users.add(C.as[i]);
    if (C.fl[i] & IA_SOLVED) solved++;
    if (k === IA_OK) ok++; else if (k === IA_FAIL) fail++;
  }
  const of = (v) => (ia ? v / ia : null);
  return { n: list.length, ia, solved, ok, fail, unrev: ia - ok - fail, users: users.size, people: people.size,
    share: list.length ? ia / list.length : null, okShare: of(ok), failShare: of(fail), unrevShare: of(ia - ok - fail) };
};
