import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../subir-skills-comunes.js', import.meta.url));
export const BASE_FALSA = pathToFileURL(fileURLToPath(new URL('./base-falsa.js', import.meta.url))).href;
export const E2E = { timeout: 30_000 };
export const URL_E2E = 'https://base.e2e.test';
export const CLAVE_E2E = randomUUID();
export const DEMO = { id: 'demo', ficheros: [{ path: 'SKILL.md', content: '---\ncommandLabel: Demo\nversion: 1.2.3\n---\n' }, { path: 'phases/01.md', content: 'fase 1' }] };
export const SKILLS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
export const ENTORNO = { SIA_SUPABASE_URL: 'https://abc.supabase.co', SIA_SUPABASE_KEY: 'clave-de-prueba' };
