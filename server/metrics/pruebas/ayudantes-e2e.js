import { abrirRevision, puertoLibre } from './ayudantes-revision.js';
import { EMAIL } from './constantes.js';
import { GROUP, REQUIRED } from '../dataset.js';

export const fila = (datos) => ({ ...Object.fromEntries(REQUIRED.map((c) => [c, ''])), ASSIGNEDGROUP: GROUP, ...datos });

const pedirCon = (api, token) => async (ruta, { metodo = 'GET', cuerpo } = {}) => {
  const respuesta = await fetch(`${api}${ruta}`, { method: metodo, headers: { 'X-SIA-Auth': token }, ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

const entrar = async (api, password) => (await (await fetch(`${api}/auth/login`, { method: 'POST', body: JSON.stringify({ email: EMAIL, password }) })).json()).token;

export const abrirBridge = async (t, escenario) => {
  const revision = await abrirRevision(escenario, await puertoLibre());
  t.after(revision.cerrar);
  return { pedir: pedirCon(revision.api, await entrar(revision.api, revision.clave)), cambiar: revision.cambiar, url: revision.url };
};
