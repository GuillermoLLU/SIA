import fs from 'node:fs';
import path from 'node:path';

const porNombre = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

export const ficherosDe = (carpeta, ruta = '') => fs.readdirSync(carpeta, { withFileTypes: true }).sort(porNombre).flatMap((entrada) => (entrada.isDirectory()
  ? ficherosDe(path.join(carpeta, entrada.name), path.posix.join(ruta, entrada.name))
  : [{ path: path.posix.join(ruta, entrada.name), content: fs.readFileSync(path.join(carpeta, entrada.name), 'utf8') }]));
