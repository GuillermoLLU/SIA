import fs from 'node:fs';
import path from 'node:path';

const ficherosDe = (carpeta) => fs.readdirSync(carpeta, { recursive: true, withFileTypes: true })
  .filter((entrada) => entrada.isFile())
  .map((entrada) => path.join(entrada.parentPath, entrada.name))
  .sort()
  .map((ruta) => ({ path: path.relative(carpeta, ruta).split(path.sep).join('/'), content: fs.readFileSync(ruta, 'utf8') }));

export const skillsDe = (carpeta) => fs.readdirSync(carpeta, { withFileTypes: true })
  .filter((entrada) => entrada.isDirectory())
  .map(({ name }) => name)
  .sort()
  .map((id) => ({ id, ficheros: ficherosDe(path.join(carpeta, id)) }));
