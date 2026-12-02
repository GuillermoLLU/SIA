import { PUERTO_VALIDO } from './constantes.js';

export const puertoDe = (texto) => {
  const puerto = /^\d{1,5}$/.test(texto) ? Number(texto) : NaN;
  return puerto >= PUERTO_VALIDO.desde && puerto <= PUERTO_VALIDO.hasta ? puerto : null;
};
