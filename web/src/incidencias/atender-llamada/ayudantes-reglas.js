import { CRITICIDAD, MOTIVO, TERCERO } from '../compartido/constantes.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, MIN_CIFRAS, NO_ES_UN_TELEFONO, TELEFONO_ENTERO } from './constantes.js';

export const cifrasDe = (texto) => texto.replaceAll(/\D/g, '');

export const esTelefono = (texto) => TELEFONO_ENTERO.test(texto.trim()) && cifrasDe(texto).length >= MIN_CIFRAS;

export const loQueFalta = ({ phone, comment }) => {
  if (!/\S/.test(phone)) return FALTA_EL_TELEFONO;
  return /\S/.test(comment) ? '' : FALTA_LO_HABLADO;
};

export const faltaParaGuardar = ({ phone }) => (esTelefono(phone) ? undefined : NO_ES_UN_TELEFONO);

export const notaDeLlamada = ({ phone, comment }) => ({ body: `${phone.trim()} ${comment.trim()}`, tag: 'CALLOK', visibility: 'internal' });

const avisoDeLlamada = (id) => `Llamada registrada en el Seguimiento de ${id}. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.`;

const avisoDeCriticidad = (valor) => `Pendiente cambiar la criticidad a ${CRITICIDAD[valor]} en Remedy: aún no está integrado.`;

export const avisoAlGuardar = (id, antes, ahora) => (ahora === antes ? avisoDeLlamada(id) : `${avisoDeLlamada(id)} ${avisoDeCriticidad(ahora)}`);

export const escaladaA = (issue) => {
  const tercero = TERCERO[issue.reason];
  const motivo = MOTIVO[issue.reason];
  return tercero ? `Escalada a ${tercero}` : motivo && motivo !== 'Escalada' ? `Escalada · ${motivo}` : 'Escalada';
};
