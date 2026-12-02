import { CONTENIDO_LARGO, DEMASIADOS, FICHERO_MAL, MAX_CONTENIDO, MAX_FICHEROS, MAX_NOMBRE, MAX_RUTA, NOMBRE_LARGO, RUTA_DE_OTRA, RUTA_LARGA, RUTA_MAL, RUTA_REPETIDA, SIN_FICHEROS, TRAMO } from './constantes.js';

const largo = (texto) => [...texto].length;

const problemaDeLaRuta = (ruta) => {
  if (largo(ruta) > MAX_RUTA) return RUTA_LARGA;
  const tramos = ruta.split('/');
  if (!tramos.every((tramo) => TRAMO.test(tramo))) return RUTA_MAL;
  return tramos.some((tramo) => Buffer.byteLength(tramo) > MAX_NOMBRE) ? NOMBRE_LARGO : null;
};

const problemaDelFichero = (fichero) => {
  if (typeof fichero?.path !== 'string' || typeof fichero.content !== 'string') return FICHERO_MAL;
  return problemaDeLaRuta(fichero.path) ?? (largo(fichero.content) > MAX_CONTENIDO ? CONTENIDO_LARGO : null);
};

const problemaEntreRutas = (rutas) => {
  const enDisco = rutas.map((ruta) => ruta.toUpperCase().toLowerCase());
  if (new Set(enDisco).size < enDisco.length) return RUTA_REPETIDA;
  return enDisco.some((ruta) => enDisco.some((otra) => otra.startsWith(`${ruta}/`))) ? RUTA_DE_OTRA : null;
};

export const problemaDeLosFicheros = (ficheros) => {
  if (!Array.isArray(ficheros) || !ficheros.length) return SIN_FICHEROS;
  if (ficheros.length > MAX_FICHEROS) return DEMASIADOS;
  return ficheros.map(problemaDelFichero).find(Boolean) ?? problemaEntreRutas(ficheros.map((fichero) => fichero.path));
};
