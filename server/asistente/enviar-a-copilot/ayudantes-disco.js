import fs from 'node:fs';
import { MAX_IMAGEN } from './constantes.js';

export const leerImagen = (ruta) => {
  try {
    const { size } = fs.statSync(ruta);
    return size > 0 && size <= MAX_IMAGEN ? fs.readFileSync(ruta) : null;
  } catch {
    return null;
  }
};
