import { createClient } from '@supabase/supabase-js';
import { postgrestFalso } from '../../../../server/shared/pruebas/postgrest-falso.js';
import { crearContextosPermitidos } from '../contextos-permitidos.js';
import { CLAVE_DE_BASE, METODOS, PROYECTOS, TABLAS, TOPE_DE_PETICIONES, URL_DE_BASE } from './constantes.js';

const deTablas = (falsa, peticion) => {
  if (peticion.method === 'HEAD') return new Response(null, { headers: { 'content-range': `*/${falsa.leer(peticion).data.length}` } });
  const { statusCode, data } = falsa[METODOS[peticion.method]](peticion);
  return data === '' ? new Response(null, { status: statusCode }) : Response.json(data, { status: statusCode });
};

const responder = (estado, url, { method, headers, body }) => {
  const { pathname, search } = new URL(url);
  const paso = `${method} ${pathname.slice('/rest/v1/'.length)}`;
  estado.pedidas.push([paso, decodeURIComponent(search), body && JSON.parse(body)]);
  if (estado.pedidas.length > TOPE_DE_PETICIONES) throw new Error('no acaba');
  if (paso === estado.falla) return Response.json({ message: 'no deja' }, { status: 400 });
  if (pathname.startsWith('/rest/v1/rpc/')) return Response.json(estado.hallazgos[JSON.parse(body).filter_project_id] ?? []);
  return deTablas(estado.falsa, { path: `${pathname}${search}`, method, body, headers: Object.fromEntries(headers) });
};

export const baseFalsa = ({ falla = '', hallazgos = {}, tablas = TABLAS } = {}) => {
  const estado = { falla, hallazgos, pedidas: [], falsa: postgrestFalso(structuredClone(tablas)) };
  const base = createClient(URL_DE_BASE, CLAVE_DE_BASE, { global: { fetch: async (url, opciones) => responder(estado, url, opciones) } });
  return { base, pedidas: estado.pedidas, tablas: estado.falsa.tablas };
};

export const conPermitidos = (base) => ({ base, proyectos: PROYECTOS, contextosPermitidos: crearContextosPermitidos({ base, proyectos: PROYECTOS }) });

export const leido = ({ content, isError = false }) => ({ texto: content[0].text, error: isError });

export const valida = (parametros, argumentos) => Object.entries(argumentos).every(([nombre, valor]) => parametros[nombre].safeParse(valor).success);
