import { spawn } from 'node:child_process';
import { randomInt, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { BRIDGE_FALSO, ESPERA_BRIDGE_MS, INTENTOS_BRIDGE, JIRA_FALSO, PLATAFORMA, PUERTOS, RAIZ, SONDEO_MS, SOCKET, USUARIO_SNOWFLAKE, VITE, WEB } from './constantes.js';

const { build, preview } = await import(VITE);

const libre = async (puerto) => {
  const sonda = net.createServer();
  const escucha = await new Promise((listo) => {
    sonda.once('error', () => listo(false));
    sonda.listen(puerto, '127.0.0.1', () => listo(true));
  });
  if (escucha) await new Promise((listo) => sonda.close(listo));
  return escucha;
};

export const puertoLibre = async () => {
  for (;;) {
    const puerto = randomInt(PUERTOS.desde, PUERTOS.hasta);
    if (await libre(puerto) && await libre(puerto + 1)) return puerto;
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

const parar = async (proceso) => {
  if (proceso.exitCode === null && proceso.signalCode === null) await new Promise((listo) => { proceso.once('exit', listo); proceso.kill(); });
};

const arrancar = async (casa, clave) => {
  const ws = await puertoLibre();
  const proceso = spawn(process.execPath, ['--import', BRIDGE_FALSO, 'server/index.js'], {
    cwd: RAIZ,
    env: { ...process.env, ...PLATAFORMA, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: path.join(casa, 'workspace'), SIA_PORT: String(ws), SIA_E2E_ESCENARIO: path.join(casa, 'escenario.json'), SIA_E2E_CLAVE: clave },
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    windowsHide: true,
  });
  if (await esperarBridge(`http://127.0.0.1:${ws + 1}/api`, proceso)) return { ws, api: ws + 1, proceso };
  await parar(proceso);
  return null;
};

const lanzarBridge = async (casa, clave) => {
  for (let intento = 1; intento <= INTENTOS_BRIDGE; intento += 1) {
    const bridge = await arrancar(casa, clave);
    if (bridge) return bridge;
  }
  throw new Error(`el bridge no arrancó tras ${INTENTOS_BRIDGE} intentos`);
};

const servir = (web, bridge, puerto) => preview({
  root: WEB,
  logLevel: 'silent',
  build: { outDir: web },
  preview: {
    host: '127.0.0.1',
    port: puerto,
    strictPort: true,
    proxy: { '/api': `http://127.0.0.1:${bridge.api}`, [SOCKET]: { target: `ws://127.0.0.1:${bridge.ws}`, ws: true } },
  },
});

export const salirCon = (revision) => async () => {
  await revision.cerrar();
  process.exit(0);
};

export const abrirRevision = async (escenario, puerto) => {
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-revision-'));
  const web = path.join(casa, 'web'), datos = path.join(casa, 'escenario.json'), clave = randomUUID();
  let bridge = null, servidor = null;
  const cerrar = async () => {
    await servidor?.close();
    if (bridge) await parar(bridge.proceso);
    fs.rmSync(casa, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  try {
    fs.writeFileSync(datos, JSON.stringify(escenario));
    fs.mkdirSync(path.join(casa, '.sia'));
    fs.writeFileSync(path.join(casa, '.sia', 'config.json'), JSON.stringify({ snowflake: { user: USUARIO_SNOWFLAKE }, jira: { baseUrl: JIRA_FALSO, token: randomUUID() } }));
    await build({ root: WEB, logLevel: 'silent', build: { outDir: web, emptyOutDir: true } });
    bridge = await lanzarBridge(casa, clave);
    servidor = await servir(web, bridge, puerto);
  } catch (e) {
    await cerrar();
    throw e;
  }
  return {
    url: `http://localhost:${puerto}/?ws=${puerto}&api=${puerto}`,
    api: `http://localhost:${puerto}/api`,
    clave,
    cambiar: (nuevo) => fs.writeFileSync(datos, JSON.stringify(nuevo)),
    cerrar,
  };
};
