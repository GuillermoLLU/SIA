import fs from 'node:fs';
import { ABIERTO } from './constantes.js';

export const conocidos = (fichero) => {
  try {
    return JSON.parse(fs.readFileSync(fichero, 'utf8'));
  } catch {
    return {};
  }
};

export const estadosDePrueba = (fichero, claves) => {
  const sabidos = conocidos(fichero);
  return new Map(claves.map((clave) => [clave, sabidos[clave] ?? ABIERTO]));
};
