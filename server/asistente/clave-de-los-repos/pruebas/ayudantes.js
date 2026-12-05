import { execFileSync } from 'node:child_process';
import { VER_CLAVES } from './constantes.js';

export const clavesEnBash = (env) => execFileSync('bash', ['-c', VER_CLAVES], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
