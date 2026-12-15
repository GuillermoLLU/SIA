import procesos from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ponerFotoDeRevision } from './ayudantes-foto.js';
import { AUN_NO, COPILOT_FALSO, FORMA_PUERTO, ORDEN_DE_SALIR, PLATAFORMA, PROYECTOS_DE_ELENA, PUERTOS_BRIDGE, PUERTO_MAXIMO, PUERTO_MINIMO, RAIZ, ROL_ADMIN, SENALES, SIN_BRIDGE, SONDEOS_BRIDGE, SONDEO_MS, SUPABASE_FALSO, TODAS_LAS_VISTAS, USO, VITE, WEB } from './constantes.js';

const clave = () => crypto.randomBytes(9).toString('base64url');

export const puertoDe = (argv) => {
  const texto = argv[2];
  const puerto = Number(texto);
  if (!FORMA_PUERTO.test(texto) || puerto < PUERTO_MINIMO || puerto > PUERTO_MAXIMO) throw new Error(USO);
  return puerto;
};

export const nuevasCuentas = () => [
  { email: 'elena@sia.test', password: clave(), rol: ROL_ADMIN, user: { id: '00000000-0000-4000-8000-0000000000e1', email: 'elena@sia.test', name: 'Elena', role: 'admin', views: TODAS_LAS_VISTAS }, asignados: PROYECTOS_DE_ELENA },
  { email: 'luis@sia.test', password: clave(), rol: null, user: { id: '00000000-0000-4000-8000-0000000000e2', email: 'luis@sia.test', name: 'Luis', role: 'agent', views: ['chat', 'metrics'], must_change_password: true } },
];

const libre = (puerto) => new Promise((listo) => {
  const sonda = net.createServer().once('error', () => listo(false));
  sonda.listen(puerto, '127.0.0.1', () => sonda.close(() => listo(true)));
});

export const parLibre = async () => {
  for (;;) {
    const ws = crypto.randomInt(PUERTOS_BRIDGE.desde, PUERTOS_BRIDGE.hasta);
    if (await libre(ws) && await libre(ws + 1)) return ws;
  }
};

const carpetaTemporal = (prefijo, limpiezas) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), prefijo));
  limpiezas.push(() => fs.rmSync(carpeta, { recursive: true }));
  return carpeta;
};

const ponerCopilotFalso = (casa) => {
  const carpeta = path.join(casa, 'bin');
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(COPILOT_FALSO.href)});\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(carpeta, 'copilot.cmd'), `@"${process.execPath}" "${fileURLToPath(COPILOT_FALSO)}" %*\r\n`);
  return carpeta;
};

export const arrancarBridge = (ws, cuentas, limpiezas) => {
  const casa = carpetaTemporal('sia-revision-', limpiezas);
  const copilotFalso = ponerCopilotFalso(casa);
  ponerFotoDeRevision(casa, new Date());
  const bridge = procesos.spawn(process.execPath, ['--import', SUPABASE_FALSO, 'server/index.js'], {
    cwd: RAIZ,
    env: { ...process.env, PATH: `${copilotFalso}${path.delimiter}${process.env.PATH}`, HOME: casa, USERPROFILE: casa, SIA_WORKSPACE: casa, SIA_PORT: String(ws), SIA_PLATFORM_URL: PLATAFORMA, SIA_REVISION_CUENTAS: JSON.stringify(cuentas) },
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
  });
  const fin = new Promise((listo) => bridge.once('exit', listo));
  limpiezas.push(() => {
    bridge.kill();
    return fin;
  });
  return bridge;
};

const responde = async (api) => {
  try {
    return (await fetch(`http://127.0.0.1:${api}/api/ping`)).ok;
  } catch (error) {
    if (error.cause?.code !== AUN_NO) throw error;
    return false;
  }
};

const dormir = () => new Promise((listo) => setTimeout(listo, SONDEO_MS));

export const esperarBridge = async (api, bridge) => {
  for (let sondeo = 0; sondeo < SONDEOS_BRIDGE && bridge.exitCode === null; sondeo += 1) {
    if (await responde(api)) return;
    await dormir();
  }
  throw new Error(SIN_BRIDGE);
};

export const servirWeb = async (puerto, ws, limpiezas) => {
  const { build, preview } = await import(VITE);
  const destino = carpetaTemporal('sia-revision-web-', limpiezas);
  await build({ root: WEB, build: { outDir: destino } });
  const finesDeLaEntrada = process.stdin.listeners('end');
  const servidor = await preview({
    root: WEB,
    build: { outDir: destino },
    preview: { host: 'localhost', port: puerto, strictPort: true, proxy: { '/api': `http://127.0.0.1:${ws + 1}`, '^/\\?a=': `ws://127.0.0.1:${ws}` } },
  });
  sinCerrarAlAcabarLaEntrada(finesDeLaEntrada);
  limpiezas.push(() => servidor.close());
};

export const sinCerrarAlAcabarLaEntrada = (antes) => {
  for (const oyente of process.stdin.listeners('end')) if (!antes.includes(oyente)) process.stdin.off('end', oyente);
};

export const salirConSenales = (cerrar) => {
  for (const senal of SENALES) process.on(senal, () => cerrar().then(() => process.exit(0)));
};

export const pideSalir = (leido) => leido.split('\n').some((linea) => linea.trim() === ORDEN_DE_SALIR);

export const salirAlPedirlo = (cerrar) => {
  let leido = '';
  const alLeer = (trozo) => {
    leido += trozo;
    if (!pideSalir(leido)) return;
    process.stdin.off('data', alLeer);
    cerrar().then(() => process.exit(0));
  };
  process.stdin.on('data', alLeer);
  process.stdin.resume();
};

const rama = () => procesos.execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: RAIZ, encoding: 'utf8' }).trim();

export const anunciarUrl = (url) => console.log(`SIA de revisión (rama ${rama()}) en ${url}`);

export const anunciarCuentas = (cuentas) => {
  for (const cuenta of cuentas) console.log(`  ${cuenta.email} · ${cuenta.password}${cuenta.user.must_change_password ? ' (contraseña por elegir)' : ''}`);
};
