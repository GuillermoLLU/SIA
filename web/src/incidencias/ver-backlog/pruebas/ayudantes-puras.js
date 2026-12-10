import { createApi } from '../../../ui/api.js';
import { SIN_FILTRO } from '../constantes.js';
import { AHORA, API_BASE, CERRADO, DATOS } from './constantes.js';

export const filtro = (cambios) => ({ ...SIN_FILTRO, ...cambios });

export const estado = (cambios) => ({ datos: DATOS, filtro: filtro(), ahora: AHORA, cargando: false, lateral: CERRADO, ...cambios });

export const ids = (lista) => lista.map((i) => i.id);

export const conElBridge = (rutas) => {
  const llamadas = [];
  const fetch = async (url, opciones) => {
    const { pathname, search } = new URL(url);
    llamadas.push([opciones.method, `${pathname}${search}`, opciones.body]);
    const [status, cuerpo] = rutas[`${opciones.method} ${pathname}${search}`];
    return new Response(JSON.stringify(cuerpo), { status });
  };
  return { api: createApi(API_BASE, () => ({}), { fetch }), llamadas };
};
