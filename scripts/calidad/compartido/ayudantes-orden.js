import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { ESPERA_GRUPO_MS, SENALES, SONDEO_GRUPO_MS } from './constantes.js';
import { destinoDelCorte, entornoEn } from './corte.js';

const avisar = (grupo, senal) => {
  try {
    return process.kill(grupo, senal);
  } catch {
    return false;
  }
};

export const terminarGrupo = async (grupo) => {
  const limite = Date.now() + ESPERA_GRUPO_MS;
  while (avisar(grupo, 0) && Date.now() < limite) await dormir(SONDEO_GRUPO_MS);
  avisar(grupo, 'SIGKILL');
};

const lanzarEn = async (temporal, argumentos, cwd) => {
  const proceso = spawn(process.execPath, argumentos, { cwd, stdio: 'inherit', detached: process.platform !== 'win32', env: entornoEn(temporal, process.env) });
  const grupo = destinoDelCorte(proceso.pid, process.platform);
  const corte = new Promise((cortar) => { for (const senal of SENALES) process.on(senal, cortar); });
  corte.then(() => avisar(grupo, 'SIGHUP'));
  const [codigo] = await once(proceso, 'close');
  await terminarGrupo(grupo);
  return codigo ?? 1;
};

export const ejecutar = async (argumentos, cwd) => {
  const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-'));
  try {
    return await lanzarEn(temporal, argumentos, cwd);
  } finally {
    fs.rmSync(temporal, { recursive: true, force: true, maxRetries: 10 });
  }
};
