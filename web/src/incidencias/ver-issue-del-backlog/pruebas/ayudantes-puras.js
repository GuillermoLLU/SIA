import { createApi } from '../../../ui/api.js';
import { panelHtml } from '../ayudantes-vista.js';
import { AHORA, API_BASE } from './constantes.js';

export const tarjetas = (html) => [...html.matchAll(/<details class="iss-wl-card" data-marca="nota-de-remedy"( open)?>\s*<summary><b>(.*?)<\/b><span class="iss-wl-peek">(.*?)<\/span><time>(.*?)<\/time><\/summary>\s*<p>([^]*?)<\/p>/g)].map((m) => [Boolean(m[1]), m[2], m[3], m[4], m[5]]);

export const asignacionFalsa = (sucesos = []) => ({
  preparar: async () => { sucesos.push(['prepara']); },
  errorHtml: () => '<p data-marca="error-de-asignar">E</p>',
  formularioHtml: (issue) => `<form data-marca="asignar">${issue.id}</form>`,
  olvidar: () => sucesos.push(['olvida']),
});

export const panel = (detalle) => panelHtml({ detalle, ahora: AHORA, asignacion: asignacionFalsa() });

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
