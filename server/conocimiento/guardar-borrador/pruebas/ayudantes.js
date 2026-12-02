import fs from 'node:fs';
import path from 'node:path';

export const enDisco = (carpeta) => (fs.existsSync(carpeta) ? fs.readdirSync(carpeta, { recursive: true })
  .filter((ruta) => fs.statSync(path.join(carpeta, ruta)).isFile())
  .sort()
  .map((ruta) => ({ path: ruta.split(path.sep).join('/'), content: fs.readFileSync(path.join(carpeta, ruta), 'utf8') })) : null);
