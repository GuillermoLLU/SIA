import { CRITICIDAD } from '../compartido/constantes.js';

export const listoParaGuardar = ({ priority, comment }, actual) => priority !== actual && Object.hasOwn(CRITICIDAD, priority) && /\S/.test(comment);

export const avisoDelCambio = (id, priority) => `Pendiente cambiar la criticidad de ${id} a ${CRITICIDAD[priority]} en Remedy: aún no está integrado.`;
