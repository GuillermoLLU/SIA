import { BORDES, MAX_MOTIVO, NO_DECIDE } from './constantes.js';

export const limpia = (linea) => linea.replace(BORDES, '').toUpperCase();

export const sugerenciaDe = (respuesta, categorias) => {
  const [primera = '', ...resto] = respuesta.split('\n').map((linea) => linea.trim()).filter(Boolean);
  const categoria = categorias.find(({ id }) => id === limpia(primera));
  return categoria ? { category: categoria.id, reason: resto.join(' ').slice(0, MAX_MOTIVO) } : { category: null, reason: NO_DECIDE };
};
