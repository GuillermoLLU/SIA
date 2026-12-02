import { execFile, spawn } from 'node:child_process';
import { randomInt, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { promisify } from 'node:util';
import { BRIDGE_FALSO, ESPERA_BRIDGE_MS, INTENTOS_BRIDGE, PLATAFORMA, PUERTOS, RAIZ, SONDEO_MS, TIPOS, USUARIO_SNOWFLAKE, VITE, WEB } from './constantes.js';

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
    env: { ...process.env, ...PLATAFORMA, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: path.join(casa, 'workspace'), SIA_PORT: String(ws), SIA_E2E_SNOWFLAKE: path.join(casa, 'snowflake.json'), SIA_E2E_CLAVE: clave },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    windowsHide: true,
  });
  proceso.salida = [];
  proceso.stdout.on('data', (trozo) => proceso.salida.push(trozo));
  proceso.stderr.on('data', (trozo) => proceso.salida.push(trozo));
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

const compilarWeb = (destino) => promisify(execFile)(process.execPath, [VITE, 'build', '--outDir', destino, '--emptyOutDir', '--logLevel', 'error'], { cwd: WEB, windowsHide: true });

const fichero = (dir, url) => {
  const ruta = new URL(url, 'http://localhost').pathname;
  if (ruta === '/') return path.join(dir, 'index.html');
  const pedido = path.resolve(dir, `.${ruta}`);
  return pedido.startsWith(dir + path.sep) && fs.statSync(pedido, { throwIfNoEntry: false })?.isFile() ? pedido : null;
};

const servirEstatico = (dir, req, res) => {
  const ruta = fichero(dir, req.url);
  if (!ruta) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(ruta)] ?? 'application/octet-stream' });
  return fs.createReadStream(ruta).pipe(res);
};

const reenviar = (api, req, res) => {
  const ida = http.request({ host: '127.0.0.1', port: api, method: req.method, path: req.url, headers: req.headers }, (vuelta) => {
    res.writeHead(vuelta.statusCode, vuelta.headers);
    vuelta.pipe(res);
  });
  ida.on('error', () => (res.headersSent ? res.destroy() : res.writeHead(502).end()));
  req.pipe(ida);
};

const tunel = (ws) => (req, socket, head) => {
  const otro = net.connect(ws, '127.0.0.1');
  const cabeceras = [];
  for (let i = 0; i < req.rawHeaders.length; i += 2) cabeceras.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
  otro.write(`${req.method} ${req.url} HTTP/1.1\r\n${cabeceras.join('\r\n')}\r\n\r\n`);
  otro.write(head);
  socket.pipe(otro).pipe(socket);
  otro.on('error', () => socket.destroy());
  socket.on('error', () => otro.destroy());
};

const escuchar = (manejador, alSubir, puerto) => new Promise((listo, falla) => {
  const servidor = http.createServer(manejador);
  servidor.on('upgrade', alSubir);
  servidor.once('error', falla);
  servidor.listen(puerto, '127.0.0.1', () => listo(servidor));
});

export const abrirRevision = async (escenario, puerto) => {
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-revision-'));
  const web = path.join(casa, 'web'), datos = path.join(casa, 'snowflake.json'), clave = randomUUID();
  let bridge = null, servidor = null;
  const cerrar = async () => {
    servidor?.closeAllConnections();
    servidor?.close();
    if (bridge) await parar(bridge.proceso);
    fs.rmSync(casa, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  try {
    fs.writeFileSync(datos, JSON.stringify(escenario));
    fs.mkdirSync(path.join(casa, '.sia'));
    fs.writeFileSync(path.join(casa, '.sia', 'config.json'), JSON.stringify({ snowflake: { user: USUARIO_SNOWFLAKE } }));
    await compilarWeb(web);
    bridge = await lanzarBridge(casa, clave);
    servidor = await escuchar((req, res) => (req.url.startsWith('/api/') ? reenviar(bridge.api, req, res) : servirEstatico(web, req, res)), tunel(bridge.ws), puerto);
  } catch (e) {
    await cerrar();
    throw e;
  }
  return {
    url: `http://localhost:${puerto}/?ws=${puerto}&api=${puerto}`,
    api: `http://localhost:${puerto}/api`,
    clave,
    cambiar: (nuevo) => fs.writeFileSync(datos, JSON.stringify(nuevo)),
    salida: () => Buffer.concat(bridge.proceso.salida).toString(),
    cerrar,
  };
};
