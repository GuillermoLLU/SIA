import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { once } from 'node:events';
import { setTimeout as dormir } from 'node:timers/promises';
import { SONDEO_MS } from './constantes.js';

export const cortarAlArrancar = async (orden, proyecto, carpeta, marca, senal) => {
  const proceso = spawn(process.execPath, [orden, carpeta], { cwd: proyecto, env: { ...process.env, NODE_TEST_CONTEXT: undefined }, stdio: 'ignore' });
  while (!fs.existsSync(marca)) await dormir(SONDEO_MS);
  proceso.kill(senal);
  await once(proceso, 'close');
  return JSON.parse(fs.readFileSync(marca, 'utf8'));
};

export const vive = (pid) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};
