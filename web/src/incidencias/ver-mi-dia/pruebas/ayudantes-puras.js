import { DIA } from './constantes.js';

export const dia = (cambios) => ({ ...DIA, ...cambios });

export const hoy = (cambios) => ({ ...DIA.hoy, ...cambios });
