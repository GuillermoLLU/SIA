import fs from 'node:fs';
import path from 'node:path';
import { FICHERO, GUION } from './constantes.js';

export const escribirGuion = (carpeta) => {
  const guion = path.join(carpeta, FICHERO);
  try {
    fs.mkdirSync(carpeta, { recursive: true });
    fs.writeFileSync(guion, GUION);
    return guion;
  } catch ({ code }) {
    console.warn(`[sia] no se pudo escribir ${FICHERO}: ${code}`);
    return null;
  }
};
