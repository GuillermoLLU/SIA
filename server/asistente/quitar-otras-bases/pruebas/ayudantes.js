import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';

export const conBases = (t, nombres) => {
  const bases = carpetaTemporal(t);
  for (const nombre of nombres) fs.mkdirSync(path.join(bases, nombre, 'skills'), { recursive: true });
  return bases;
};
