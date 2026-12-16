import { mismoNombre } from './ayudantes-nombre.js';
import { MAX_NOMBRE } from './constantes.js';

export const nombreValido = (nombre) => typeof nombre === 'string' && [...nombre.trim()].length >= 1 && [...nombre.trim()].length <= MAX_NOMBRE;

export const vinculoDe = (issues, nombre) => {
  const asignados = new Set(issues.map(({ assignee }) => assignee).filter((asignado) => mismoNombre(asignado, nombre)));
  return { matches: asignados.size, name: asignados.size === 1 ? [...asignados][0] : null };
};
