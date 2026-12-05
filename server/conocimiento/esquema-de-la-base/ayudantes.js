import { VERSION_DEL_ESQUEMA } from './constantes.js';

export const alDia = (estado) => Number(estado?.version) >= VERSION_DEL_ESQUEMA;
