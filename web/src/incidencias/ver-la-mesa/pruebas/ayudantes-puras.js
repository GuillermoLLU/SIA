import { createApi } from '../../../ui/api.js';
import { API_BASE, DATOS } from './constantes.js';

export const idsDe = (issues) => issues.map((i) => i.id);

export const datos = (cambios) => ({ ...DATOS, ...cambios });

export const piezasQueApuntan = () => {
  const llamadas = [];
  const pieza = (nombre) => (...args) => { llamadas.push([nombre, ...args]); return `<i class="iss-items" data-marca="${nombre}"></i>`; };
  return { llamadas, piezas: Object.fromEntries(['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'fecha', 'boton', 'llamada', 'historico', 'cargar'].map((n) => [n, pieza(n)])) };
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
