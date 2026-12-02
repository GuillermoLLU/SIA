import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { ACCESO, BASE_DE_LA_INSTANCIA, DUENO, RECHAZO } from './constantes.js';

const guardada = (claves, { p_user: usuario, p_base: base, p_power_key: clave }) => [
  ...claves.filter((fila) => fila.user_id !== usuario || fila.base_id !== base),
  ...(clave ? [{ user_id: usuario, base_id: base, power_key: clave }] : []),
];

export const plataformaFalsa = ({ personas = [], bases = [BASE_DE_LA_INSTANCIA], conexiones = [ACCESO], claves = [], falla = {} } = {}) => {
  const plataforma = { claves, llamadas: [] };
  const respuestas = {
    platform_list_users: () => personas,
    platform_list_bases: () => bases,
    platform_set_knowledge: () => null,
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

const deGrupos = (ruta) => ruta.startsWith('/rest/v1/access_groups');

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

export const baseDeProyectosFalsa = (t, { estado = [200, DUENO], grupos = [200, []] } = {}) => {
  const base = agenteFalso(t);
  base.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST', headers: conLaClaveDelDueno }).reply(...estado).persist();
  base.intercept({ path: deGrupos, method: 'GET', headers: conLaClaveDelDueno }).reply(...grupos).persist();
};
