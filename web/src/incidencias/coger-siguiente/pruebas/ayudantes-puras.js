import { createApi } from '../../../ui/api.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, CABECERAS } from './constantes.js';

export const conElBridge = (rutas) => {
  const red = {};
  const llamadas = redFalsa({ mock: { method: (objeto, nombre, falso) => { red.fetch = falso; } } }, rutas);
  return { api: createApi(API_BASE, () => CABECERAS, { fetch: (url, opciones) => red.fetch(url, opciones) }), llamadas };
};
