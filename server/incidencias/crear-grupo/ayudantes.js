import { origenDe } from '../compartido/ayudantes-origen.js';
import { conTexto } from '../compartido/con-texto.js';
import { CRITICIDAD } from '../compartido/constantes.js';
import { MAX_PROBLEMA, NO_AGRUPABLE, PROBLEMA_LARGO, SIN_MARCADAS, SIN_PROBLEMA } from './constantes.js';

export const problemaDelGrupo = ({ children, problem }, sueltas) => {
  if (!Array.isArray(children) || children.length === 0) return SIN_MARCADAS;
  const agrupables = new Set(sueltas.map((suelta) => suelta.id));
  if (new Set(children).size !== children.length || !children.every((hija) => agrupables.has(hija))) return NO_AGRUPABLE;
  if (!conTexto(problem)) return SIN_PROBLEMA;
  return [...problem.trim()].length > MAX_PROBLEMA ? PROBLEMA_LARGO : null;
};

export const porCriticidadYEdad = (a, b) => (CRITICIDAD[b.priority] ?? 0) - (CRITICIDAD[a.priority] ?? 0) || a.reported.localeCompare(b.reported) || a.id.localeCompare(b.id);

export const notaDeGrupo = (problema, padre, hijas) => `Nuevo grupo de incidencias recurrentes que tratan el problema: ${problema.trim()}. Padre: ${padre}; hijas: ${hijas.join(', ')}.`;

export const origenesDe = (foto, ids) => Object.fromEntries(ids.map((id) => [id, origenDe(foto.buscar(id))]));
