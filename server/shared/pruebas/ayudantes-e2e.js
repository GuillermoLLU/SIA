import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { CREDENCIALES, ESPERA_BRIDGE_MS, ESTADO_FALSO, INTENTOS_BRIDGE, PLATAFORMA, PUERTO_OCUPADO, PUERTOS, RAIZ, SONDEO_MS, SUPABASE_FALSO } from './constantes.js';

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

const responde = (api) => fetch(`${api}/ping`).then((respuesta) => respuesta.ok, () => false);

const esperarBridge = async (api, proceso) => {
  const limite = Date.now() + ESPERA_BRIDGE_MS;
  while (Date.now() < limite && proceso.exitCode === null && !PUERTO_OCUPADO.test(proceso.salida.join(''))) {
    if (await responde(api)) return true;
    await dormir(SONDEO_MS);
  }
  return false;
};

const lanzarBridge = async (t, usuario, base) => {
  const ws = await parDePuertos();
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-e2e-bridge-'));
  const proceso = spawn(process.execPath, ['--import', SUPABASE_FALSO, 'server/index.js'], {
    cwd: RAIZ,
    env: { ...process.env, ...PLATAFORMA, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: path.join(casa, 'workspace'), SIA_PORT: String(ws), SIA_E2E_USUARIO: JSON.stringify(usuario), SIA_E2E_CLAVE: CREDENCIALES.password, SIA_E2E_ROLES: JSON.stringify(base.roles ?? []), SIA_E2E_REGLAS: JSON.stringify(base.reglas ?? []), SIA_E2E_BASE: JSON.stringify(base.base ?? null), ...base.entorno?.(casa) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const fin = once(proceso, 'exit');
  proceso.salida = [];
  proceso.stdout.on('data', (trozo) => proceso.salida.push(trozo));
  proceso.stderr.on('data', (trozo) => proceso.salida.push(trozo));
  t.after(async () => {
    proceso.kill();
    await fin;
    fs.rmSync(casa, { recursive: true, force: true });
  });
  const api = `http://127.0.0.1:${ws + 1}/api`;
  return { api, puerto: ws, casa, proceso, vivo: await esperarBridge(api, proceso) };
};

const estadoDe = (casa) => () => JSON.parse(fs.readFileSync(path.join(casa, ESTADO_FALSO), 'utf8'));

const salidaDe = (proceso) => () => Buffer.concat(proceso.salida).toString();

const entrar = async (api) => (await (await fetch(`${api}/auth/login`, { method: 'POST', body: JSON.stringify(CREDENCIALES) })).json()).token;

const pedirA = (api) => async (ruta, { token, metodo = 'GET', cuerpo } = {}) => {
  const respuesta = await fetch(`${api}${ruta}`, { method: metodo, headers: token === undefined ? {} : { 'X-SIA-Auth': token }, ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }) });
  return { status: respuesta.status, body: await respuesta.json() };
};

export const abrirBridge = async (t, usuario, base = {}) => {
  for (let intento = 1; intento <= INTENTOS_BRIDGE; intento += 1) {
    const bridge = await lanzarBridge(t, usuario, base);
    if (bridge.vivo) return { pedir: pedirA(bridge.api), socket: `ws://127.0.0.1:${bridge.puerto}`, token: await entrar(bridge.api), estado: estadoDe(bridge.casa), salida: salidaDe(bridge.proceso), cerrar: () => bridge.proceso.kill() };
    bridge.proceso.kill();
  }
  throw new Error(`El bridge de prueba no arrancó tras ${INTENTOS_BRIDGE} intentos.`);
};
