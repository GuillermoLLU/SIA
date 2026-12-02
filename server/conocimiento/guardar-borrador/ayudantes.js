import fs from 'node:fs';
import path from 'node:path';
import { rutaLimpia } from './ayudantes-ficheros.js';

export const escribirBorrador = (carpeta, ficheros) => {
  fs.rmSync(carpeta, { recursive: true, force: true });
  for (const fichero of ficheros) {
    const destino = path.join(carpeta, ...rutaLimpia(fichero.path).split('/'));
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, fichero.content);
  }
};
