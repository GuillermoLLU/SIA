import fs from 'node:fs';
import path from 'node:path';

const leerCarpeta = (carpeta, ruta = '') => fs.readdirSync(carpeta).sort().flatMap((nombre) => (fs.lstatSync(path.join(carpeta, nombre)).isDirectory()
  ? leerCarpeta(path.join(carpeta, nombre), path.posix.join(ruta, nombre))
  : [{ path: path.posix.join(ruta, nombre), content: fs.readFileSync(path.join(carpeta, nombre), 'utf8') }]));

export const leerBorrador = (carpeta, id) => (fs.existsSync(path.join(carpeta, id)) ? leerCarpeta(path.join(carpeta, id)) : null);
