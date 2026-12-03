import { conoceElOrigen, origenDe } from './ayudantes-origen.js';

export const paraSusOrigenes = (issues, grupos) => issues.filter((issue) => conoceElOrigen(grupos, issue));

export const origenParaLaBase = (foto, id) => {
  const issue = foto.buscar(id);
  return issue ? { p_origin: origenDe(issue) } : {};
};
