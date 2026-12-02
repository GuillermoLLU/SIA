import fs from 'node:fs';
import path from 'node:path';

export const otrasBases = (carpeta, base) => (fs.existsSync(carpeta) ? fs.readdirSync(carpeta).filter((nombre) => nombre !== base?.id) : []);

export const quitar = (carpeta, nombre) => {
  try {
    fs.rmSync(path.join(carpeta, nombre), { recursive: true, force: true });
  } catch ({ code }) {
    console.warn(`[sia] no se pudo quitar una base anterior: ${code}`);
  }
};
