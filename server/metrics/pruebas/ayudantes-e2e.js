import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { BRIDGE_FALSO, CREDENCIALES, ESPERA_BRIDGE_MS, INTENTOS_BRIDGE, PLATAFORMA, PUERTOS, RAIZ, SONDEO_MS, USUARIO_SNOWFLAKE } from './constantes.js';
import { GROUP, REQUIRED } from '../dataset.js';

export const fila = (datos) => ({ ...Object.fromEntries(REQUIRED.map((c) => [c, ''])), ASSIGNEDGROUP: GROUP, ...datos });

const libre = async (puerto) => {
  const sonda = net.createServer();
  const escucha = await new Promise((listo) => {
    sonda.once('error', () => listo(false));
    sonda.listen(puerto, '127.0.0.1', () => listo(true));
  });
  if (escucha) await new Promise((listo) => sonda.close(listo));
  return escucha;
};

const parDePuertos = async () => {
  for (;;) {
    const ws = randomInt(PUERTOS.desde, PUERTOS.hasta);
    if (await libre(ws) && await libre(ws + 1)) return ws;
  }
};

const responde = (api) => fetch(`${api}/ping`).then((r) => r.ok, () => false);

const esperarBridge = async (api, proceso) => {
  const limite = Date.now() + ESPERA_BRIDGE_MS;
  while (Date.now() < limite && proceso.exitCode === null) {
    if (await responde(api)) return true;
    await dormir(SONDEO_MS);
  }
  return false;
};

const cerrar = async (proceso, casa) => {
  if (proceso.exitCode === null) await new Promise((listo) => { proceso.once('exit', listo); proceso.kill(); });
  fs.rmSync(casa, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
};

const lanzarBridge = async (t, escenario) => {
  const ws = await parDePuertos();
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-e2e-snowflake-'));
  const fichero = path.join(casa, 'snowflake.json');
  fs.writeFileSync(fichero, JSON.stringify(escenario));
  const proceso = spawn(process.execPath, ['--import', BRIDGE_FALSO, 'server/index.js'], {
    cwd: RAIZ,
    env: { ...process.env, ...PLATAFORMA, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: path.join(casa, 'workspace'), SIA_PORT: String(ws), SIA_E2E_SNOWFLAKE: fichero },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  proceso.salida = [];
  proceso.stdout.on('data', (trozo) => proceso.salida.push(trozo));
  proceso.stderr.on('data', (trozo) => proceso.salida.push(trozo));
  t.after(() => cerrar(proceso, casa));
  const api = `http://127.0.0.1:${ws + 1}/api`;
  return { api, fichero, proceso, vivo: await esperarBridge(api, proceso) };
};

const pedirCon = (api, token) => async (ruta, { metodo = 'GET', cuerpo } = {}) => {
  const respuesta = await fetch(`${api}${ruta}`, { method: metodo, headers: { 'X-SIA-Auth': token }, ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

const entrar = async (api) => (await (await fetch(`${api}/auth/login`, { method: 'POST', body: JSON.stringify(CREDENCIALES) })).json()).token;

export const abrirBridge = async (t, escenario) => {
  for (let intento = 1; intento <= INTENTOS_BRIDGE; intento += 1) {
    const bridge = await lanzarBridge(t, escenario);
    if (!bridge.vivo) continue;
    const pedir = pedirCon(bridge.api, await entrar(bridge.api));
    await pedir('/config', { metodo: 'PUT', cuerpo: { snowflake: { user: USUARIO_SNOWFLAKE } } });
    return { pedir, cambiar: (nuevo) => fs.writeFileSync(bridge.fichero, JSON.stringify(nuevo)), salida: () => Buffer.concat(bridge.proceso.salida).toString() };
  }
  throw new Error(`El bridge de prueba no arrancó tras ${INTENTOS_BRIDGE} intentos.`);
};
