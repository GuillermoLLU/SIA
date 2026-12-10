import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';

export const ponerImagen = (t, nombre, datos) => {
  const ruta = path.join(carpetaTemporal(t), nombre);
  fs.writeFileSync(ruta, datos);
  return ruta;
};
