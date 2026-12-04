import path from 'node:path';
import { FORMATO } from './constantes.js';
import { COPIA_DE_ANTES, COPIAS, LOTE_DEL_CALCULO } from './constantes-copia.js';
import { ErrorDeDatos } from './error-de-datos.js';

export const nombreDeLaCopia = (formato = FORMATO) => `datos-f${formato}.json`;

const ceder = () => new Promise((listo) => setImmediate(listo));

export const recorrer = async (repositorio, informe, alContar) => {
  let vistas = 0;
  for (const fila of repositorio.incidencias()) {
    if (informe.add(fila)) alContar();
    if (++vistas % LOTE_DEL_CALCULO === 0) await ceder();
  }
};

const leerUna = (fs, fichero) => {
  try {
    const datos = JSON.parse(fs.readFileSync(fichero, 'utf8'));
    return datos?.meta?.format === FORMATO ? datos : null;
  } catch {
    return null;
  }
};

export const leerLaGuardada = (fs, carpeta) => leerUna(fs, path.join(carpeta, nombreDeLaCopia())) || leerUna(fs, path.join(carpeta, COPIA_DE_ANTES));

export const copiasEn = (fs, carpeta) => {
  const deLaCarpeta = fs.existsSync(carpeta) ? fs.readdirSync(carpeta).filter((nombre) => COPIAS.test(nombre)) : [];
  return [...new Set([nombreDeLaCopia(), COPIA_DE_ANTES, ...deLaCarpeta])];
};

export const sinDatos = (error) => {
  if (error instanceof ErrorDeDatos) return null;
  throw error;
};
