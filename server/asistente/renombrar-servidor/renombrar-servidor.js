import { NOMBRE, NOMBRE_ANTIGUO } from './constantes.js';

export const renombrarServidor = (texto) => texto.replaceAll(NOMBRE_ANTIGUO, NOMBRE);
