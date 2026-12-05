import { crearCopia } from '../copia.js';
import { fsFalso, repositorioFalso } from './ayudantes.js';

export const ahoraDeLaCopia = () => new Date('2026-11-06T10:00:00Z');

export const copiaCon = (filas, fs = fsFalso(), registrar = () => {}) => ({ fs, copia: crearCopia({ repositorio: repositorioFalso(filas), carpeta: '/d', fs, ahora: ahoraDeLaCopia, registrar }) });
