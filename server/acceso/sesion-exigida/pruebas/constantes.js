import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SIN_SESION = [
  ['/api/uploads/a.png', 'GET'],
  ['/api/version', 'GET'],
  ['/api/version', 'POST'],
];
export const CON_SESION = [
  ['/api/uploads/a.png', 'DELETE'],
  ['/api/upload', 'POST'],
  ['/api/metrics/progress', 'GET'],
  ['/api/config', 'PUT'],
  ['/api', 'GET'],
];
export const INICIA_SESION = { respuesta: { status: 401, body: { error: 'Inicia sesión.', auth: true } } };
export const ELIGE_CONTRASENA = { respuesta: { status: 401, body: { error: 'Elige tu contraseña para seguir.', auth: true } } };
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
