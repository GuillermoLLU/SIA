import { conoceElOrigen, origenDe } from './ayudantes-origen.js';

export const paraSusOrigenes = (issues, grupos) => issues.filter((issue) => conoceElOrigen(grupos, issue));

export const origenParaLaBase = (foto, id) => {
  const issue = foto.buscar(id);
  return issue ? { p_origin: origenDe(issue) } : {};
};

export const origenesDe = (foto, ids) => Object.fromEntries(ids.map((id) => [id, origenDe(foto.buscar(id))]));
