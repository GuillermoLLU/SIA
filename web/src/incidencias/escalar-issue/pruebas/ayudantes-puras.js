import { createApi } from '../../../ui/api.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { avisoDelPaso, faltaEnElPaso } from '../ayudantes-reglas.js';
import { API_BASE } from './constantes.js';
import { CABECERAS, CONTEXTO, ENCONTRADOS, RUTAS_DEL_BRIDGE } from './constantes-puras.js';

export const falta = (n, valores) => faltaEnElPaso(n, valores, CONTEXTO);

export const aviso = (n, valores, encontrados = ENCONTRADOS) => avisoDelPaso(n, valores, { ...CONTEXTO, encontrados });

export const conElBridge = () => {
  const red = {};
  const llamadas = redFalsa({ mock: { method: (objeto, nombre, falso) => { red.fetch = falso; } } }, RUTAS_DEL_BRIDGE);
  return { api: createApi(API_BASE, () => CABECERAS, red), llamadas };
};

export const filasDelTicket = (html) => [...html.matchAll(/<h5 data-marca="apartado-del-ticket">([^<]+)<\/h5><p>([^<]*)<\/p>/g)].map(([, titulo, texto]) => [titulo, texto]);

export const fasesDe = (html) => [...html.matchAll(/<\/i>([^<]+)/g)].map(([, fase]) => fase);

export const nombresDelGrupo = (html, grupo) => [...html.split(`<h4>${grupo}</h4>`)[1].split('</section>')[0].matchAll(/<span>([^<]+)<\/span>/g)].map(([, nombre]) => nombre);
