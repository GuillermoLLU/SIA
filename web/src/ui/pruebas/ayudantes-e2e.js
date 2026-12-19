import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { build, preview } from 'vite';
import { CREDENCIALES, ESPERA_BRIDGE_MS, INTENTOS_BRIDGE, PLATAFORMA, PUERTO_OCUPADO, PUERTO_WEB, PUERTOS, RAIZ, SONDEO_MS, SUPABASE_FALSO, USUARIO, VENTANA, WEB } from './constantes.js';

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
    if (await libre(ws) && await libre(ws + 1)) return { ws, api: ws + 1 };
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

const lanzarBridge = async (t, usuario, base, cogidas, notas, entorno) => {
  const puertos = await parDePuertos();
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-e2e-'));
  const proceso = spawn(process.execPath, ['--import', SUPABASE_FALSO, 'server/index.js'], {
    cwd: RAIZ,
    env: { ...process.env, ...PLATAFORMA, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: path.join(casa, 'workspace'), SIA_PORT: String(puertos.ws), SIA_E2E_USUARIO: JSON.stringify(usuario), SIA_E2E_CLAVE: CREDENCIALES.password, SIA_E2E_BASE: JSON.stringify(base), SIA_E2E_COGIDAS: JSON.stringify(cogidas), SIA_E2E_NOTAS: JSON.stringify(notas), ...entorno(casa) },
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
  const api = `http://127.0.0.1:${puertos.api}/api`;
  return { api, puertos, proceso, vivo: await esperarBridge(api, proceso) };
};

const arrancarBridge = async (t, usuario, base, cogidas, notas, entorno) => {
  for (let intento = 1; intento <= INTENTOS_BRIDGE; intento += 1) {
    const bridge = await lanzarBridge(t, usuario, base, cogidas, notas, entorno);
    if (bridge.vivo) return bridge;
    bridge.proceso.kill();
  }
  throw new Error(`El bridge de prueba no arrancó tras ${INTENTOS_BRIDGE} intentos.`);
};

const compilarWeb = async (t) => {
  const destino = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-e2e-web-'));
  t.after(() => fs.rmSync(destino, { recursive: true, force: true }));
  await build({ root: WEB, logLevel: 'silent', build: { outDir: destino, emptyOutDir: true } });
  const servidor = await preview({ root: WEB, logLevel: 'silent', build: { outDir: destino }, preview: { host: '127.0.0.1', port: PUERTO_WEB, strictPort: false } });
  t.after(() => new Promise((cerrado) => servidor.httpServer.close(cerrado)));
  return servidor.resolvedUrls.local[0];
};

const abrirNavegador = async (t) => {
  const lanzado = chromium.launch({ channel: 'chrome', headless: true, handleSIGHUP: false });
  let cierre = null;
  const cerrar = () => {
    cierre ??= lanzado.then((navegador) => navegador.close());
    return cierre;
  };
  process.once('SIGHUP', cerrar);
  t.after(cerrar);
  return lanzado;
};

const iniciarSesion = async (api) => (await (await fetch(`${api}/auth/login`, { method: 'POST', body: JSON.stringify(CREDENCIALES) })).json()).token;

const pedirCon = (api, token) => async (ruta, { method = 'GET', body } = {}) => {
  const respuesta = await fetch(`${api}${ruta}`, { method, headers: { 'X-SIA-Auth': token }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return respuesta.json();
};

export const abrirSia = async (t, { sesion = true, usuario = USUARIO, base = null, cogidas = [], notas = [], preparar = async () => {}, entorno = () => ({}) } = {}) => {
  const [{ api, puertos }, web, navegador] = await Promise.all([arrancarBridge(t, usuario, base, cogidas, notas, entorno), compilarWeb(t), abrirNavegador(t)]);
  const pedir = pedirCon(api, await iniciarSesion(api));
  await preparar(pedir);
  const contexto = await navegador.newContext({ viewport: VENTANA });
  if (sesion) await contexto.addInitScript((token) => sessionStorage.setItem('sia-auth', token), await iniciarSesion(api));
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('pageerror', (error) => errores.push(error.message));
  await pagina.goto(`${web}?ws=${puertos.ws}&api=${puertos.api}`);
  return { pagina, pedir, errores };
};
