import { CONTENIDO_LARGO, DEMASIADOS, FICHERO_MAL, MAX_CONTENIDO, MAX_FICHEROS, MAX_RUTA, RUTA_LARGA, RUTA_MAL, RUTA_REPETIDA, SIN_FICHEROS, TRAMO } from './constantes.js';

const largo = (texto) => [...texto].length;

export const rutaLimpia = (ruta) => {
  if (/^[\\/]/.test(ruta)) return null;
  const tramos = ruta.split(/[\\/]/).filter((tramo) => tramo && tramo !== '.');
  return tramos.every((tramo) => TRAMO.test(tramo)) ? tramos.join('/') : null;
};

const problemaDelFichero = (fichero) => {
  if (typeof fichero?.path !== 'string' || typeof fichero.content !== 'string') return FICHERO_MAL;
  if (largo(fichero.path) > MAX_RUTA) return RUTA_LARGA;
  if (!rutaLimpia(fichero.path)) return RUTA_MAL;
  return largo(fichero.content) > MAX_CONTENIDO ? CONTENIDO_LARGO : null;
};

export const problemaDeLosFicheros = (ficheros) => {
  if (!Array.isArray(ficheros) || !ficheros.length) return SIN_FICHEROS;
  if (ficheros.length > MAX_FICHEROS) return DEMASIADOS;
  const problema = ficheros.map(problemaDelFichero).find(Boolean);
  if (problema) return problema;
  return new Set(ficheros.map((fichero) => rutaLimpia(fichero.path).toLowerCase())).size < ficheros.length ? RUTA_REPETIDA : null;
};
