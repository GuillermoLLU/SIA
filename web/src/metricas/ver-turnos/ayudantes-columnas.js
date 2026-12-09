import { PERSONAS_ACTIVAS } from './constantes.js';

export const sinPersonasConUnaSola = (m, columnas) => (m.S.sides.some((x) => x?.people?.size === 1) ? columnas.filter((d) => d[0] !== PERSONAS_ACTIVAS) : columnas);
