import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const WEB = fileURLToPath(new URL('../../../web/', import.meta.url));
export const VITE = fileURLToPath(new URL('../../../web/node_modules/vite/bin/vite.js', import.meta.url));
export const BRIDGE_FALSO = new URL('./bridge-falso.mjs', import.meta.url).href;
export const SNOWFLAKE_FALSO = new URL('./snowflake-falso.js', import.meta.url).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: 'sb_publishable_e2e' };
export const EMAIL = 'elena@sia.test';
export const USUARIO = { id: 'u1', email: EMAIL, name: 'Elena', views: ['metrics'], must_change_password: false };
export const USUARIO_SNOWFLAKE = 'ELENA.E2E';
export const IP_PRIVADA = '10.0.0.1';
export const PUERTOS = { desde: 20000, hasta: 29998 };
export const PUERTO_VALIDO = { desde: 1024, hasta: 65535 };
export const ESPERA_BRIDGE_MS = 15000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const E2E = { timeout: 90000 };
export const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
export const ESPERA_REVISION_MS = 8000;
export const FILAS_REVISION = [
  { INCIDENTNUMBER: 'INC000000100001', ASSIGNEE: 'ANA LOPEZ', SUMMARY: 'No imprime etiquetas en la línea 3', PRIORITY: 'High', STATUS: 'CLOSED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-03 08:10:00.000', LASTRESOLUTIONDATE: '2026-11-03 11:40:00.000', LASTMODIFIEDDATE: '2026-11-03 12:00:00.000' },
  { INCIDENTNUMBER: 'INC000000100002', ASSIGNEE: 'LUIS PEREZ', SUMMARY: 'El escáner no lee los bultos', PRIORITY: 'Medium', STATUS: 'RESOLVED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-05 09:30:00.000', LASTRESOLUTIONDATE: '2026-11-06 10:00:00.000', LASTMODIFIEDDATE: '2026-11-06 10:05:00.000' },
  { INCIDENTNUMBER: 'INC000000100003', ASSIGNEE: 'ANA LOPEZ', SUMMARY: 'Pedido bloqueado en preparación', PRIORITY: 'Critical', STATUS: 'IN_PROGRESS', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-18 16:20:00.000', LASTMODIFIEDDATE: '2026-11-19 09:00:00.000' },
  { INCIDENTNUMBER: 'INC000000100004', ASSIGNEE: 'MARTA GIL', SUMMARY: 'Alta de usuario en el SGA', PRIORITY: 'Low', STATUS: 'PENDING', STATUSREASON: 'CLIENT_ACTION_REQUIRED', SERVICETYPE: 'User Service Request', REPORTEDDATE: '2026-11-24 12:00:00.000', LASTMODIFIEDDATE: '2026-11-25 08:30:00.000' },
  { INCIDENTNUMBER: 'INC000000100005', ASSIGNEE: 'LUIS PEREZ', SUMMARY: 'Error al cerrar la ola', PRIORITY: 'Medium', STATUS: 'ASSIGNED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-12-01 07:45:00.000', LASTMODIFIEDDATE: '2026-12-01 07:45:00.000' },
];
