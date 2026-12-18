import procesos, { spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Agent, fetch as fetchUndici } from 'undici';
import { baseFalsa } from '../ayudantes-falso.js';
import { COPILOT_FALSO } from '../constantes.js';
import { BASE, OCUPADOS } from './constantes.js';

export const puertoLibre = () => new Promise((listo) => {
  const sonda = net.createServer();
  sonda.listen(0, '127.0.0.1', () => {
    const { port } = sonda.address();
    sonda.close(() => listo(port));
  });
});

export const ocupar = (t, puerto, direccion) => new Promise((listo) => {
  const servidor = net.createServer();
  t.after(() => new Promise((cerrado) => servidor.close(cerrado)));
  servidor.listen(puerto, direccion, listo);
});

export const vaciarColas = () => new Promise((listo) => setImmediate(listo));

export const pedir = async (url, { metodo = 'GET', cuerpo, token } = {}) => {
  const respuesta = await fetch(url, { method: metodo, headers: token ? { 'X-SIA-Auth': token } : {}, ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}) });
  return { status: respuesta.status, texto: await respuesta.text() };
};

const abreSocket = (puerto, token) => new Promise((listo) => {
  const socket = new WebSocket(`ws://localhost:${puerto}/?a=${encodeURIComponent(token)}`);
  socket.onopen = () => {
    socket.close();
    listo(true);
  };
  socket.onerror = () => listo(false);
});

export const lanzarRevision = (t, orden, puerto) => {
  const proceso = spawn(process.execPath, [orden, ...(puerto === undefined ? [] : [String(puerto)])], { stdio: ['pipe', 'pipe', 'pipe'] });
  proceso.salida = '';
  proceso.errores = '';
  proceso.stdout.on('data', (trozo) => { proceso.salida += trozo; });
  proceso.stderr.on('data', (trozo) => { proceso.errores += trozo; });
  const fin = new Promise((listo) => proceso.once('exit', listo));
  t.after(async () => {
    if (proceso.exitCode === null && proceso.signalCode === null) proceso.stdin.write('salir\n');
    await fin;
  });
  return proceso;
};

export const lanzarElFalso = (t, modo, casa) => {
  const proceso = spawn(process.execPath, [fileURLToPath(COPILOT_FALSO), modo], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, HOME: casa } });
  proceso.salida = '';
  proceso.errores = '';
  proceso.stdout.on('data', (trozo) => { proceso.salida += trozo; });
  proceso.stderr.on('data', (trozo) => { proceso.errores += trozo; });
  t.after(() => proceso.kill('SIGTERM'));
  return proceso;
};

export const casaTemporal = (t) => {
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'copilot-revision-'));
  t.after(() => fs.rmSync(casa, { recursive: true, force: true }));
  return casa;
};

export const conHomeTemporal = (t) => {
  const antes = process.env.HOME;
  process.env.HOME = casaTemporal(t);
  t.after(() => { process.env.HOME = antes; });
};

export const chatQueApunta = () => {
  const mandados = [];
  return { chat: { mandar: (mensaje) => mandados.push(mensaje), vueltas: 0, sesion: null }, mandados };
};

export const tiposDe = (mandados) => mandados.map((m) => m.params?.event?.type ?? m.method ?? `respuesta ${m.id}`);

export const enTramaPara = (mensaje) => {
  const texto = JSON.stringify(mensaje);
  return `Content-Length: ${Buffer.byteLength(texto)}\r\n\r\n${texto}`;
};

export const hastaQueDiga = (proceso, patron, espera) => new Promise((listo, falla) => {
  const limite = setTimeout(() => falla(new Error(`No dijo ${patron}: ${proceso.salida}${proceso.errores}`)), espera);
  const mirar = () => {
    if (!patron.test(proceso.salida)) return;
    clearTimeout(limite);
    listo(proceso.salida);
  };
  proceso.stdout.on('data', mirar);
});

export const terminado = (proceso) => new Promise((listo) => proceso.once('exit', (codigo) => listo(codigo)));

export const cuentasDe = (salida) => Object.fromEntries([...salida.matchAll(/^ {2}(\S+@sia\.test) · (\S+)/gm)].map(([, email, clave]) => [email, clave]));

const entrarPor = async (puerto, email, password) => JSON.parse((await pedir(`http://localhost:${puerto}/api/auth/login`, { metodo: 'POST', cuerpo: { email, password } })).texto).token;

export const redConOcupados = (t) => {
  const sondeos = [];
  t.mock.method(net, 'createServer', () => {
    const sonda = new EventEmitter();
    sonda.listen = (puerto, direccion, alEscuchar) => {
      sondeos.push([puerto, direccion]);
      setImmediate(() => (OCUPADOS.includes(puerto) ? sonda.emit('error', new Error('EADDRINUSE')) : alEscuchar()));
    };
    sonda.close = (alCerrar) => setImmediate(alCerrar);
    return sonda;
  });
  return sondeos;
};

export const servirPing = (t, puerto, estado) => new Promise((listo) => {
  const servidor = http.createServer((req, res) => {
    res.writeHead(req.url === '/api/ping' ? estado : 404);
    res.end('{}');
  });
  t.after(() => new Promise((cerrado) => servidor.close(cerrado)));
  servidor.listen(puerto, '127.0.0.1', listo);
});

export const causaDe = async (promesa) => {
  try {
    await promesa;
    return 'ok';
  } catch (error) {
    return error.cause?.code ?? error.code;
  }
};

export const nuevos = (antes, despues) => despues.filter((oyente) => !antes.includes(oyente));

export const libreOtraVez = (puerto) => new Promise((listo) => {
  const sonda = net.createServer().once('error', () => listo(false));
  sonda.listen(puerto, 'localhost', () => sonda.close(() => listo(true)));
});

export const preguntarA = (agente, origen = BASE) => async (ruta, { metodo = 'POST', cuerpo, token } = {}) => {
  const respuesta = await fetchUndici(`${origen}${ruta}`, {
    method: metodo,
    dispatcher: agente,
    headers: { apikey: 'publica', 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
  });
  const texto = await respuesta.text();
  return { status: respuesta.status, cuerpo: texto ? JSON.parse(texto) : null };
};

export const espiarArranque = (t, fs, procesos) => {
  const carpetas = [];
  const bridges = [];
  const crear = fs.mkdtempSync;
  const lanzar = procesos.spawn;
  t.mock.method(fs, 'mkdtempSync', (...argumentos) => {
    const carpeta = crear(...argumentos);
    carpetas.push(carpeta);
    return carpeta;
  });
  t.mock.method(procesos, 'spawn', (...argumentos) => {
    const hijo = lanzar(...argumentos);
    if (argumentos[1].includes('server/index.js')) bridges.push(hijo);
    return hijo;
  });
  t.after(() => bridges.forEach((bridge) => bridge.kill('SIGKILL')));
  return { carpetas, bridges };
};

export const salidaDe = (proceso) => (proceso.exitCode === null && proceso.signalCode === null ? terminado(proceso) : Promise.resolve());

export const comprobarRevision = async (puerto, cuentas) => {
  const [elena, luis] = cuentas;
  const portada = await pedir(`http://localhost:${puerto}/?ws=${puerto}&api=${puerto}`);
  const ping = JSON.parse((await pedir(`http://localhost:${puerto}/api/ping`)).texto);
  const deElena = await entrarPor(puerto, elena.email, elena.password);
  const deLuis = await entrarPor(puerto, luis.email, luis.password);
  return {
    portada: portada.status === 200 && portada.texto.includes('<title>SIA</title>'),
    ping: ping.sia,
    sinSesion: await pedir(`http://localhost:${puerto}/api/metrics/progress`),
    elena: await pedir(`http://localhost:${puerto}/api/metrics/progress`, { token: deElena }),
    luis: await pedir(`http://localhost:${puerto}/api/metrics/progress`, { token: deLuis }),
    socket: await abreSocket(puerto, deElena),
  };
};

export const silenciar = (t) => {
  for (const metodo of ['log', 'info', 'warn']) t.mock.method(console, metodo, () => {});
};

export const entrarEnLaBase = async (preguntar, { email, password }) => (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email, password } })).cuerpo.access_token;

export const copilotDeLaRevision = async (puerto, email, password) => {
  const url = `http://localhost:${puerto}/api/providers/copilot`;
  const token = await entrarPor(puerto, email, password);
  const cuerpo = async (ruta, metodo) => JSON.parse((await pedir(`${url}${ruta}`, { metodo, token })).texto);
  const { loggedIn } = await cuerpo('', 'GET');
  const { code, url: direccion } = await cuerpo('/login', 'POST');
  const { error } = await cuerpo('/cancel', 'POST');
  const { ok } = await cuerpo('/logout', 'POST');
  return { loggedIn, code, direccion, error, ok };
};

export const bridgeLanzado = (t, arrancar) => {
  const limpiezas = [];
  const lanzamiento = t.mock.method(procesos, 'spawn', () => Object.assign(new EventEmitter(), { kill: () => {} }));
  arrancar(1, [], limpiezas);
  const [, , { env }] = lanzamiento.mock.calls[0].arguments;
  const carpeta = env.PATH.split(path.delimiter)[0];
  return { primera: (orden) => fs.readFileSync(path.join(carpeta, orden), 'utf8'), limpiar: () => limpiezas.forEach((limpieza) => limpieza()) };
};

export const conSesiones = async (cuentas) => {
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const [elena, luis] = await Promise.all(cuentas.map((cuenta) => entrarEnLaBase(preguntar, cuenta)));
  return { comoElena: (funcion, cuerpo = {}) => preguntar(`/rest/v1/rpc/${funcion}`, { token: elena, cuerpo }), comoLuis: (funcion, cuerpo = {}) => preguntar(`/rest/v1/rpc/${funcion}`, { token: luis, cuerpo }), sinSesion: (funcion) => preguntar(`/rest/v1/rpc/${funcion}`, { cuerpo: {} }) };
};
