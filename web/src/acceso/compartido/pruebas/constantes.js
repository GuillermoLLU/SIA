import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../../../', import.meta.url));
export const WEB = fileURLToPath(new URL('../../../../', import.meta.url));
export const SUPABASE_FALSO = pathToFileURL(fileURLToPath(new URL('./supabase-falso.js', import.meta.url))).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: `sb_publishable_${randomUUID()}` };
export const USUARIO = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] };
export const CREDENCIALES = { email: 'e2e@sia.test', password: randomUUID() };
export const VENTANA = { width: 1280, height: 800 };
export const ESPERA_BRIDGE_MS = 15_000;
export const PUERTOS = { desde: 20_000, hasta: 29_998 };
export const INTENTOS_BRIDGE = 3;
export const PUERTO_WEB = 41_730;
export const PUERTO_OCUPADO = /puerto \d+ en uso/;
export const SONDEO_MS = 100;
export const E2E = { timeout: 90_000 };
export const REGLA_DE_SERIE = { id: '00000000-0000-4000-8000-0000000000b1', name: 'Regla básica', criteria: ['recent', 'prio', 'month', 'severity', 'age'], builtin: true };
