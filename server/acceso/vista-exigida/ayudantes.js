import { VISTA_DE_AREA } from './constantes.js';

export const vistaExigida = ([, area, sub], metodo) => {
  if (area === 'admin') return sub === 'check' ? null : 'admin';
  if (area === 'skills') return metodo === 'DELETE' || sub === 'publish' ? 'lab' : null;
  return VISTA_DE_AREA.get(area) ?? null;
};
