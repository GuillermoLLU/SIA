import fs from 'node:fs';
import path from 'node:path';
import { NOMBRE_DE_ADJUNTO } from './constantes.js';

export const leerAdjunto = (carpeta, nombre) => {
  const ruta = NOMBRE_DE_ADJUNTO.test(nombre) && path.join(carpeta, nombre);
  return ruta && fs.existsSync(ruta) ? fs.readFileSync(ruta) : null;
};
