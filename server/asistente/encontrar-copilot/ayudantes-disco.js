import fs from 'node:fs';

export const esFichero = (ruta) => {
  try {
    return fs.statSync(ruta).isFile();
  } catch {
    return false;
  }
};
