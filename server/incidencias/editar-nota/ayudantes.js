import { conTexto } from '../compartido/con-texto.js';
import { MAX_NOTA, NOTA_LARGA, SIN_NOTA } from './constantes.js';

export const problemaDelTexto = (texto) => {
  if (!conTexto(texto)) return SIN_NOTA;
  return [...texto.trim()].length > MAX_NOTA ? NOTA_LARGA : null;
};
