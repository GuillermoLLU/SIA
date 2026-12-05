import { COLUMNAS_OBLIGATORIAS } from './constantes.js';
import { ErrorDeDatos } from './error-de-datos.js';

export const comprobarColumnas = (fila) => {
  const faltan = COLUMNAS_OBLIGATORIAS.filter((columna) => !(columna in fila));
  if (faltan.length) throw new ErrorDeDatos(`La consulta de incidencias no trae ${faltan.join(', ')}.`);
};
