import { createApi } from '../../../ui/api.js';
import { ABIERTA, API_BASE, ISSUE, MESA, PIEZAS } from './constantes.js';

export const issue = (cambios) => ({ ...ISSUE, ...cambios });

export const abierta = (cambios) => ({ ...ABIERTA, issue: issue(cambios) });

export const aperturaQueApunta = (mesa = MESA) => {
  const llamadas = [];
  const pieza = (nombre) => (...args) => { llamadas.push([nombre, ...args]); return nombre; };
  const seguimiento = { mostrar: pieza('mostrar'), pestana: pieza('pestana') };
  const piezas = Object.fromEntries(PIEZAS.map((n) => [n, pieza(n)]));
  return { llamadas, a: { seguimiento, piezas, laMesa: () => mesa } };
};

export const argumentosDe = (llamadas, nombre) => llamadas.find(([pieza]) => pieza === nombre).slice(1);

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
