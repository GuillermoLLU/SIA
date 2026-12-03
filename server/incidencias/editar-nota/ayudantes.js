import { conTexto } from '../compartido/con-texto.js';
import { MAX_NOTA, NO_ES_TUYA, NOTA_LARGA, PLAZO_MS, SIN_NOTA, FUERA_DE_PLAZO, YA_NO_EXISTE } from './constantes.js';

export const problemaDelTexto = (texto) => {
  if (!conTexto(texto)) return SIN_NOTA;
  return [...texto.trim()].length > MAX_NOTA ? NOTA_LARGA : null;
};

export const problemaDeEditar = (nota, usuario, ahora) => {
  if (!nota) return YA_NO_EXISTE;
  if (nota.author_id !== usuario) return NO_ES_TUYA;
  return ahora.getTime() - new Date(nota.created_at).getTime() > PLAZO_MS ? FUERA_DE_PLAZO : null;
};
