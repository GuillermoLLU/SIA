import { enlacesDe, raizDe } from './ayudantes-familia.js';
import { delMismoModulo, ficha } from './ayudantes-candidatas.js';
import { ABIERTAS, CERRADA } from './constantes.js';

export const candidatasDe = (issue, issues, deSia, cogidas) => {
  const enlaces = enlacesDe(issues, deSia);
  const padres = new Set(enlaces.map((enlace) => enlace.padre));
  const enFamilia = new Set([...padres, ...enlaces.map((enlace) => enlace.hija)]);
  const delModulo = issues.filter(delMismoModulo(issue));
  const deFicha = (otra) => ficha(otra, enlaces, cogidas);
  const raiz = raizDe(issue.id, enlaces);
  const grupo = issues.find((otra) => otra.id === raiz && padres.has(otra.id));
  return {
    parents: issues.filter((otra) => otra.id !== issue.id && padres.has(otra.id) && ABIERTAS.has(otra.status)).map(deFicha),
    loose: delModulo.filter((otra) => !enFamilia.has(otra.id) && ABIERTAS.has(otra.status)).map(deFicha),
    history: delModulo.filter((otra) => padres.has(otra.id) && otra.status === CERRADA && otra.center === issue.center).map(deFicha),
    group: grupo ? deFicha(grupo) : null,
  };
};
