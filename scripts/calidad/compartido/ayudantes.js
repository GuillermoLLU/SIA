import fs from 'node:fs';
import path from 'node:path';
import { CARACTERES, MAX_LONGITUD } from './constantes.js';

export const normalizarCarpeta = (carpeta, cwd) => {
  if (carpeta.length > MAX_LONGITUD || !CARACTERES.test(carpeta)) {
    throw new Error(`La carpeta ${JSON.stringify(carpeta)} no es válida: solo letras, números, «_», «-», «.» y «/», hasta ${MAX_LONGITUD} caracteres.`);
  }
  const normalizada = path.posix.normalize(carpeta.replaceAll('\\', '/'));
  const relativa = normalizada.replace(/\/$/, '');
  if (path.posix.isAbsolute(normalizada) || relativa === '.' || relativa.split('/').includes('..')) {
    throw new Error(`La carpeta ${JSON.stringify(carpeta)} queda fuera del proyecto.`);
  }
  if (!fs.statSync(path.join(cwd, relativa), { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`La carpeta ${JSON.stringify(carpeta)} no existe.`);
  }
  return relativa;
};
