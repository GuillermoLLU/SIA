import { enlacesDe, hijasDe, nodo, raizDe } from './ayudantes-familia.js';

export const familiaDe = (id, issues, deSia, deAntecedentes) => {
  const enlaces = enlacesDe(issues, deSia);
  const raiz = raizDe(id, enlaces);
  const antecedentes = deAntecedentes.filter((fila) => fila.owner_id === raiz);
  const hijas = hijasDe(raiz, enlaces);
  if (!hijas.length && !antecedentes.length) return null;
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  return {
    parent: nodo(raiz, porId),
    children: hijas.map((enlace) => ({ ...nodo(enlace.hija, porId), source: enlace.origen })),
    backgrounds: antecedentes.map((fila) => nodo(fila.background_id, porId)),
  };
};
