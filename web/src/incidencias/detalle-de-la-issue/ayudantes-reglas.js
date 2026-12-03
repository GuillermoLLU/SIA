import { ESTADO } from './constantes.js';

export const cuando = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}` : '—');

export const nombreDelEstado = (estado) => ESTADO[estado] || estado;
