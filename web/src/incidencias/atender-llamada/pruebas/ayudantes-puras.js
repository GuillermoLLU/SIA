import { createApi } from '../../../ui/api.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, CABECERAS, RUTAS_DEL_BRIDGE } from './constantes.js';

export const conElBridge = () => {
  const red = {};
  const llamadas = redFalsa({ mock: { method: (objeto, nombre, falso) => { red.fetch = falso; } } }, RUTAS_DEL_BRIDGE);
  const direcciones = [];
  const fetch = (url, opciones) => {
    direcciones.push(url);
    return red.fetch(url, opciones);
  };
  return { api: createApi(API_BASE, () => CABECERAS, { fetch }), llamadas, direcciones };
};
