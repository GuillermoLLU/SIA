import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { CARPETAS, HOOK, LIMITE_MS, MUTANTES, ROOT } from './mutantes-constantes.mjs';

export const ficheros = () => CARPETAS.flatMap((dir) => readdirSync(path.join(ROOT, dir), { recursive: true })
  .filter((f) => MUTANTES.test(f)).map((f) => path.join(ROOT, dir, f)));

export const run = (tests, mutant) => spawnSync(process.execPath, ['--import', HOOK, '--test', '--test-isolation=none', ...tests],
  { cwd: ROOT, env: { ...process.env, SIA_MUTANT: JSON.stringify(mutant) }, encoding: 'utf8', timeout: LIMITE_MS });
