import { createApi } from '../../../ui/api.js';
import { API_BASE } from './constantes.js';

export const opciones = (html) => [...html.matchAll(/data-pick-opt="([^"]*)"/g)].map((m) => m[1]);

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
