import { otrasBases, quitar } from './ayudantes.js';

export const crearQuitarOtrasBases = (carpeta) => (base) => {
  for (const nombre of otrasBases(carpeta, base)) quitar(carpeta, nombre);
};
