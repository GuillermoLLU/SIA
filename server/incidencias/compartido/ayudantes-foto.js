import fs from 'node:fs';
import { FOTO_VACIA } from './constantes.js';

export const huellaDe = (fichero) => {
  const datos = fs.statSync(fichero, { throwIfNoEntry: false });
  return datos ? `${datos.ino} ${datos.mtimeMs} ${datos.size}` : '';
};

export const leerFoto = (fichero) => {
  try {
    return JSON.parse(fs.readFileSync(fichero, 'utf8'));
  } catch {
    return FOTO_VACIA;
  }
};
