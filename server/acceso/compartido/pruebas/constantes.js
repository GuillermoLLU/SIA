import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SAL = '00112233445566778899aabbccddeeff';
export const NO_PINES = ['', '123', '12345', '12a4', ' 1234', '١٢٣٤', 1234, null, undefined];
export const ADMIN = { id: 'u-admin', email: 'admin@empresa.com', name: 'Admin', role: 'admin' };
export const CLAVE = 'Clave-Buena-2026!';
export const DOCE_HORAS = 12 * 60 * 60 * 1000;
export const TREINTA_DIAS = 30 * 24 * 60 * 60 * 1000;
export const RAIZ = fileURLToPath(new URL('../../../../', import.meta.url));
export const SUPABASE_FALSO = pathToFileURL(fileURLToPath(new URL('./supabase-falso.js', import.meta.url))).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: `sb_publishable_${randomUUID()}` };
export const CREDENCIALES = { email: 'e2e@sia.test', password: randomUUID() };
export const PUERTOS = { desde: 20_000, hasta: 29_998 };
export const ESPERA_BRIDGE_MS = 15_000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const PUERTO_OCUPADO = /puerto \d+ en uso/;
export const E2E = { timeout: 60_000 };
