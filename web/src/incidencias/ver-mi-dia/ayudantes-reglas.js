import { OBJETIVO } from './constantes.js';

export const relleno = (resueltas) => Math.min(100, resueltas / OBJETIVO.max * 100);
