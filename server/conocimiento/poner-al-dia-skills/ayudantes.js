import { CADA_MS } from './constantes.js';

export const haPasado = (ultima = 0, ahora) => ahora - ultima > CADA_MS;
