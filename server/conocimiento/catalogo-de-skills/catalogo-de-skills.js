import fs from 'node:fs';
import { fichaActiva } from './ayudantes.js';

export const catalogoDeSkills = (carpeta) => {
  try {
    return fs.readdirSync(carpeta, { withFileTypes: true }).filter((entrada) => entrada.isDirectory()).flatMap(({ name: id }) => fichaActiva(carpeta, id));
  } catch {
    return [];
  }
};
