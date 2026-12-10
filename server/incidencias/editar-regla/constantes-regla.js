import { CRITERIOS } from '../compartido/constantes-criterios.js';

export const MAX_NOMBRE = 60;
export const SIN_NOMBRE = 'Ponle un nombre a la regla.';
export const NOMBRE_LARGO = `El nombre no puede pasar de ${MAX_NOMBRE} caracteres.`;
export const SIN_CRITERIOS = 'Añade al menos un criterio.';
export const CRITERIO_DESCONOCIDO = 'Hay un criterio que no existe.';
export const CRITERIO_REPETIDO = 'Un criterio no se repite.';
export const CONOCIDOS = new Set(CRITERIOS.map(({ id }) => id));
