import { enlacesDe, hijasDe, nodo, padreDe } from './ayudantes-familia.js';

export const familiaDe = (id, issues, deSia) => {
  const enlaces = enlacesDe(issues, deSia);
  const padre = padreDe(id, enlaces);
  if (!padre) return null;
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  return { parent: nodo(padre, porId), children: hijasDe(padre, enlaces).map((enlace) => ({ ...nodo(enlace.hija, porId), source: enlace.origen })) };
};
