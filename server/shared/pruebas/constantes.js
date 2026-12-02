import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const SUPABASE_FALSO = pathToFileURL(fileURLToPath(new URL('./supabase-falso.js', import.meta.url))).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: `sb_publishable_${randomUUID()}` };
export const CREDENCIALES = { email: 'e2e@sia.test', password: randomUUID() };
export const PUERTOS = { desde: 20_000, hasta: 29_998 };
export const ESPERA_BRIDGE_MS = 15_000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const PUERTO_OCUPADO = /puerto \d+ en uso/;
export const E2E = { timeout: 60_000 };
export const QUIEN = { user: { id: '66666666-6666-4666-8666-666666666666', views: ['people'] }, accessToken: randomUUID(), token: randomUUID() };
export const ESTADO_FALSO = 'supabase-falso.json';
export const BASE_LOCAL = 'https://127.0.0.1:2';
export const RESERVADOS = new Set(['select', 'order', 'offset', 'limit', 'columns']);
export const ID_ENTERO = /^eq\.-?\d+$/;
export const NO_ES_ENTERO = { statusCode: 400, data: { message: 'invalid input syntax for type bigint' } };
