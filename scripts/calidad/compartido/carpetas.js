import { MAX_CARPETAS } from './constantes.js';
import { normalizarCarpeta } from './ayudantes.js';

export const validarCarpetas = (carpetas, cwd) => {
  if (carpetas.length > MAX_CARPETAS) throw new Error(`Como mucho ${MAX_CARPETAS} carpetas.`);
  return carpetas.map((carpeta) => normalizarCarpeta(carpeta, cwd));
};
