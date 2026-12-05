import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { createClient } from '@supabase/supabase-js';
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { servir } from '../../../shared/pruebas/ayudantes.js';
import { deTabla, postgrestFalso } from '../../../shared/pruebas/postgrest-falso.js';
import { ACCESO, BASE_DE_LA_INSTANCIA, ESPERA_MS, RECHAZO, SONDEO_MS } from './constantes.js';

const guardada = (claves, { p_user: usuario, p_base: base, p_power_key: clave }) => [
  ...claves.filter((fila) => fila.user_id !== usuario || fila.base_id !== base),
  ...(clave ? [{ user_id: usuario, base_id: base, power_key: clave }] : []),
];

export const plataformaFalsa = ({ personas = [], bases = [BASE_DE_LA_INSTANCIA], conexiones = [ACCESO], claves = [], asignado = [], falla = {} } = {}) => {
  const plataforma = { claves, llamadas: [] };
  const respuestas = {
    platform_list_users: () => personas,
    platform_list_bases: () => bases,
    platform_set_knowledge: () => null,
    platform_my_knowledge: () => asignado,
    platform_base_access: () => conexiones,
    platform_person_keys: ({ p_user: usuario }) => plataforma.claves.filter((fila) => usuario === undefined || fila.user_id === usuario),
    platform_set_person_key: (argumentos) => { plataforma.claves = guardada(plataforma.claves, argumentos); },
  };
  plataforma.rpc = async (jwt, nombre, argumentos) => {
    plataforma.llamadas.push([jwt, nombre, argumentos]);
    if (falla[nombre]) throw falla[nombre];
    return respuestas[nombre](argumentos);
  };
  return plataforma;
};

const conLaClaveDelDueno = (cabeceras) => cabeceras['x-sia-power'] === ACCESO.power_key && cabeceras.apikey === ACCESO.publishable_key && !('x-sia-tokens' in cabeceras);

const deClaves = (ruta) => ruta.startsWith('/rest/v1/power_keys');

const filtro = (ruta, campo) => new URLSearchParams(ruta.split('?')[1]).get(campo);

const agenteFalso = (t) => {
  const anterior = getGlobalDispatcher();
  const agente = new MockAgent();
  agente.enableNetConnect(/^127\.0\.0\.1:\d+$/);
  setGlobalDispatcher(agente);
  t.after(() => setGlobalDispatcher(anterior));
  return agente.get(ACCESO.url);
};

const listar = (enLaBase, opciones) => ({ statusCode: 200, data: [...enLaBase.values()].filter((clave) => filtro(opciones.path, 'owner') === null || `eq.${clave.owner}` === filtro(opciones.path, 'owner')) });

const crear = (enLaBase, opciones) => {
  const clave = JSON.parse(opciones.body);
  enLaBase.set(clave.key, clave);
  return { statusCode: 201, data: '' };
};

const cambiar = (enLaBase, opciones) => {
  const key = filtro(opciones.path, 'key').slice('eq.'.length);
  if (!enLaBase.has(key)) return { statusCode: 200, data: [] };
  enLaBase.set(key, { ...enLaBase.get(key), ...JSON.parse(opciones.body) });
  return { statusCode: 200, data: [enLaBase.get(key)] };
};

const quitar = (enLaBase, opciones) => {
  enLaBase.delete(filtro(opciones.path, 'key').slice('eq.'.length));
  return { statusCode: 204, data: '' };
};

export const baseDeClavesFalsa = (t, claves = []) => {
  const base = agenteFalso(t);
  const enLaBase = new Map(claves.map((clave) => [clave.key, clave]));
  const peticiones = [];
  const responder = (accion) => (opciones) => {
    peticiones.push(opciones.method);
    return accion(enLaBase, opciones);
  };
  base.intercept({ path: deClaves, method: 'GET', headers: conLaClaveDelDueno }).reply(responder(listar)).persist();
  base.intercept({ path: deClaves, method: 'POST', headers: conLaClaveDelDueno }).reply(responder(crear)).persist();
  base.intercept({ path: deClaves, method: 'PATCH', headers: conLaClaveDelDueno }).reply(responder(cambiar)).persist();
  base.intercept({ path: deClaves, method: 'DELETE', headers: conLaClaveDelDueno }).reply(responder(quitar)).persist();
  return { claves: () => [...enLaBase.values()], peticiones };
};

export const baseQueRechaza = (t) => {
  const base = agenteFalso(t);
  for (const metodo of ['GET', 'POST', 'PATCH', 'DELETE']) base.intercept({ path: deClaves, method: metodo }).reply(403, { message: RECHAZO }).persist();
};

export const autenticacionFalsa = (sesiones) => ({ context: async (token) => sesiones[token] ?? null });

export const avisosDelRegistro = (t) => {
  t.mock.method(console, 'warn', () => {});
  return () => console.warn.mock.calls.map((llamada) => llamada.arguments[0]);
};

export const servirConContexto = (t, ruta, contexto) => servir(t, (req, res) => ruta(req, res, new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean), contexto));

export const baseDeTablasFalsa = (t, tablas = {}, fallos = []) => {
  const base = agenteFalso(t);
  const falso = postgrestFalso(tablas);
  for (const [metodo, tabla] of fallos) base.intercept({ path: (ruta) => ruta.startsWith(`/rest/v1/${tabla}`), method: metodo }).reply(400, { message: `${metodo} ${tabla}: la base no deja` }).persist();
  base.intercept({ path: deTabla, method: 'GET' }).reply(falso.leer).persist();
  base.intercept({ path: deTabla, method: 'POST' }).reply(falso.insertar).persist();
  base.intercept({ path: deTabla, method: 'PATCH' }).reply(falso.cambiar).persist();
  base.intercept({ path: deTabla, method: 'DELETE' }).reply(falso.borrar).persist();
  return { tablas: falso.tablas, db: createClient(ACCESO.url, ACCESO.publishable_key) };
};

export const carpetaTemporal = (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-borradores-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  return carpeta;
};

export const ponerBorrador = (carpeta, id, ficheros) => {
  for (const fichero of ficheros) {
    const destino = path.join(carpeta, id, ...fichero.path.split('/'));
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, fichero.content);
  }
};

export const esperarA = async (condicion) => {
  const limite = Date.now() + ESPERA_MS;
  while (!condicion()) {
    if (Date.now() > limite) throw new Error('No llegó a pasar a tiempo.');
    await dormir(SONDEO_MS);
  }
};
