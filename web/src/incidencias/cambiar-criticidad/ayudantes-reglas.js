import { CRITICIDAD } from '../compartido/constantes.js';
import { FALTA_EL_MOTIVO, FALTA_OTRA_CRITICIDAD } from './constantes.js';

export const loQueFalta = ({ priority, comment }, actual) => {
  if (priority === actual || !Object.hasOwn(CRITICIDAD, priority)) return FALTA_OTRA_CRITICIDAD;
  return /\S/.test(comment) ? '' : FALTA_EL_MOTIVO;
};

export const avisoDelCambio = (id, priority) => `Pendiente cambiar la criticidad de ${id} a ${CRITICIDAD[priority]} en Remedy: aún no está integrado.`;
