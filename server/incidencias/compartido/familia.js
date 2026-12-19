import { enlacesDe, hijasDe, nodo, raizDe } from './ayudantes-familia.js';

export const familiaDe = (id, issues) => {
  const enlaces = enlacesDe(issues);
  const raiz = raizDe(id, enlaces);
  const hijas = hijasDe(raiz, enlaces);
  if (!hijas.length) return null;
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  return { parent: nodo(raiz, porId), children: hijas.map((enlace) => nodo(enlace.hija, porId)) };
};
