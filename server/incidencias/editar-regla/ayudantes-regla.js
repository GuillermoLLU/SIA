import { conTexto } from '../compartido/con-texto.js';
import { CONOCIDOS, CRITERIO_DESCONOCIDO, CRITERIO_REPETIDO, MAX_NOMBRE, NOMBRE_LARGO, SIN_CRITERIOS, SIN_NOMBRE } from './constantes-regla.js';

export const problemaDelNombre = (nombre) => {
  if (!conTexto(nombre)) return SIN_NOMBRE;
  return nombre.trim().length > MAX_NOMBRE ? NOMBRE_LARGO : null;
};

export const problemaDeLosCriterios = (criterios) => {
  if (!Array.isArray(criterios) || !criterios.length) return SIN_CRITERIOS;
  if (criterios.some((criterio) => !CONOCIDOS.has(criterio))) return CRITERIO_DESCONOCIDO;
  return new Set(criterios).size === criterios.length ? null : CRITERIO_REPETIDO;
};

export const problemaDeLaRegla = ({ name, criteria }) => problemaDelNombre(name) ?? problemaDeLosCriterios(criteria);
