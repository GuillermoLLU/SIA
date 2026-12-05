import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, MIN_CIFRAS, NO_ES_UN_TELEFONO, TELEFONO_ENTERO } from './constantes.js';

export const cifrasDe = (texto) => texto.replaceAll(/\D/g, '');

export const esTelefono = (texto) => TELEFONO_ENTERO.test(texto.trim()) && cifrasDe(texto).length >= MIN_CIFRAS;

export const faltaParaGuardar = ({ phone, comment }) => {
  if (!/\S/.test(phone)) return FALTA_EL_TELEFONO;
  if (!/\S/.test(comment)) return FALTA_LO_HABLADO;
  return esTelefono(phone) ? undefined : NO_ES_UN_TELEFONO;
};

export const notaDeLlamada = ({ phone, comment }) => ({ body: `${phone.trim()} ${comment.trim()}`, tag: 'CALLOK', visibility: 'internal' });

export const avisoDeLlamada = (id) => `Llamada registrada en el Seguimiento de ${id}. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.`;
