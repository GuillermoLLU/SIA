import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const BRIDGE_FALSO = new URL('./bridge-falso.mjs', import.meta.url).href;
export const SNOWFLAKE_FALSO = new URL('./snowflake-falso.js', import.meta.url).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: 'sb_publishable_e2e' };
export const CREDENCIALES = { email: 'e2e@sia.test', password: 'clave-de-la-prueba' };
export const USUARIO = { id: 'u1', email: CREDENCIALES.email, name: 'Elena', views: ['metrics'], must_change_password: false };
export const USUARIO_SNOWFLAKE = 'ELENA.E2E';
export const IP_PRIVADA = '10.0.0.1';
export const PUERTOS = { desde: 20000, hasta: 29998 };
export const ESPERA_BRIDGE_MS = 15000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const E2E = { timeout: 60000 };
