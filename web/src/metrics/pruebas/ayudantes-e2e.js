import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { LISTA, RAIZ, REVISION } from './constantes.js';

const puertoLibre = async () => {
  const sonda = net.createServer();
  await new Promise((listo) => sonda.listen(0, '127.0.0.1', listo));
  const { port } = sonda.address();
  await new Promise((listo) => sonda.close(listo));
  return port;
};

const orden = () => JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8')).scripts.revision.split(' ').slice(1);

const esperarSalida = (proceso) => new Promise((listo, falla) => {
  let salida = '';
  proceso.stdout.on('data', (trozo) => { salida += trozo; if (LISTA.test(salida)) listo(salida); });
  proceso.once('exit', (codigo) => falla(new Error(`la revisión salió con ${codigo}: ${salida}`)));
});

const cerrar = (proceso) => new Promise((listo) => {
  if (proceso.exitCode !== null) return listo();
  proceso.once('exit', listo);
  return proceso.disconnect();
});

export const abrirRevision = async (t) => {
  const proceso = spawn(process.execPath, [...orden(), String(await puertoLibre())], { cwd: RAIZ, stdio: ['ignore', 'pipe', 'ignore', 'ipc'], windowsHide: true });
  t.after(() => cerrar(proceso));
  const salida = await esperarSalida(proceso);
  const [, url, email, clave] = REVISION.exec(salida);
  return { url, email, clave };
};
