import { SIN_FILTRO } from '../constantes.js';
import { AHORA, CERRADO, DATOS } from './constantes.js';

export const filtro = (cambios) => ({ ...SIN_FILTRO, ...cambios });

export const estado = (cambios) => ({ datos: DATOS, filtro: filtro(), ahora: AHORA, cargando: false, lateral: CERRADO, ...cambios });

export const ids = (lista) => lista.map((i) => i.id);
