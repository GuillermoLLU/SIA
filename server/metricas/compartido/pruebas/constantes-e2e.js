import { fileURLToPath, pathToFileURL } from 'node:url';

export const SNOWFLAKE_FALSO = pathToFileURL(fileURLToPath(new URL('./snowflake-falso.js', import.meta.url))).href;
export const CONECTOR_FALSO = new URL('./conector-falso.js', import.meta.url).href;
export const DNS_FALSO = new URL('./dns-falso.js', import.meta.url).href;
export const DIRECCION = { dentro: '10.0.0.1', fuera: '8.8.8.8' };
export const ELENA = { id: '22222222-2222-4222-8222-222222222222', email: 'elena@sia.test', name: 'Elena', role: 'user', views: ['metrics'] };
export const SIN_METRICAS = { ...ELENA, views: ['issues'] };
export const USUARIO_DE_SNOWFLAKE = { user: 'ELENA@EXT.INDITEX.COM' };
