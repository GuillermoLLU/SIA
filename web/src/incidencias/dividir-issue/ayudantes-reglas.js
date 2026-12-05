import { NECESITA } from './constantes.js';

export const faltaParaDividir = (campos) => NECESITA.find(([nombre]) => !/\S/.test(campos[nombre]))?.[1];

export const avisoDeDivision = (id) => `División de ${id} preparada. De momento no sale hacia Remedy: cuando conectemos SIGLO, actualizará la original y creará la nueva.`;
