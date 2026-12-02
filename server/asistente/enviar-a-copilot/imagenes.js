import { leerImagen } from './ayudantes-disco.js';
import { rutasDeImagen } from './rutas-de-imagen.js';

const laQueHay = (candidatas) => candidatas.map((ruta) => ({ ruta, datos: leerImagen(ruta) })).find(({ datos }) => datos);

export const imagenesDe = (texto) => {
  const halladas = rutasDeImagen(texto).map(laQueHay).filter(Boolean);
  return [...new Map(halladas.map((imagen) => [imagen.ruta, imagen])).values()];
};
