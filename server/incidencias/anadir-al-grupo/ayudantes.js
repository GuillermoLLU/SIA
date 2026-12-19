import { ABIERTAS } from '../compartido/constantes.js';
import { DEMASIADAS, GRUPO_CERRADO, MAX_A_LA_VEZ, NO_ANADIBLE, SIN_GRUPO, SIN_MARCADAS } from './constantes.js';

export const problemaAlAnadir = ({ children }, { group, loose }) => {
  if (!group) return SIN_GRUPO;
  if (!ABIERTAS.has(group.status)) return GRUPO_CERRADO;
  if (!Array.isArray(children) || children.length === 0) return SIN_MARCADAS;
  if (children.length > MAX_A_LA_VEZ) return DEMASIADAS;
  const anadibles = new Set(loose.map((suelta) => suelta.id));
  return new Set(children).size !== children.length || !children.every((hija) => anadibles.has(hija)) ? NO_ANADIBLE : null;
};
