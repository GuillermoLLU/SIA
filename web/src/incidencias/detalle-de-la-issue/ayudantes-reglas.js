import { ESTADO } from '../compartido/constantes.js';

export const nombreDelEstado = (estado) => ESTADO[estado] || estado;
