import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const HOOK = pathToFileURL(path.join(ROOT, 'scripts/mutantes-hook.mjs')).href;
export const CARPETAS = ['web/src', 'server'];
export const MUTANTES = /(^|[\\/])pruebas[\\/]mutantes\.js$/;
export const LIMITE_MS = 120000;
