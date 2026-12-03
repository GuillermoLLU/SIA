import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const WEB = fileURLToPath(new URL('../../../web/', import.meta.url));
export const VITE = new URL('../../../web/node_modules/vite/dist/node/index.js', import.meta.url).href;
export const SOCKET = '^/\\?a=';
export const BRIDGE_FALSO = new URL('./bridge-falso.mjs', import.meta.url).href;
export const SNOWFLAKE_FALSO = new URL('./snowflake-falso.js', import.meta.url).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: 'sb_publishable_e2e' };
export const EMAIL = 'elena@sia.test';
export const USUARIO = { id: 'u1', email: EMAIL, name: 'Elena', views: ['metrics'], must_change_password: false };
export const USUARIO_SNOWFLAKE = 'ELENA.E2E';
export const JIRA_FALSO = 'https://jira.e2e.test';
export const ESPERA_JIRA_REVISION_MS = 5000;
export const IP_PRIVADA = '10.0.0.1';
export const PUERTOS = { desde: 20000, hasta: 29998 };
export const PUERTO_VALIDO = { desde: 1024, hasta: 65535 };
export const ESPERA_BRIDGE_MS = 15000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const E2E = { timeout: 90000 };
export const ESPERA_REVISION_MS = 8000;
export const FILAS_REVISION = [
  { INCIDENTNUMBER: 'INC000000100001', ASSIGNEE: 'ANA LOPEZ', SUMMARY: 'No imprime etiquetas en la línea 3', VENDORTICKETNUMBER: 'TEC: SGAEWMSAP-7037', PRIORITY: 'High', STATUS: 'CLOSED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-03 08:10:00.000', LASTRESOLUTIONDATE: '2026-11-03 11:40:00.000', LASTMODIFIEDDATE: '2026-11-03 12:00:00.000' },
  { INCIDENTNUMBER: 'INC000000100002', ASSIGNEE: 'LUIS PEREZ', SUMMARY: 'El escáner no lee los bultos', PRIORITY: 'Medium', STATUS: 'RESOLVED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-05 09:30:00.000', LASTRESOLUTIONDATE: '2026-11-06 10:00:00.000', LASTMODIFIEDDATE: '2026-11-06 10:05:00.000' },
  { INCIDENTNUMBER: 'INC000000100003', ASSIGNEE: 'ANA LOPEZ', SUMMARY: 'Pedido bloqueado en preparación', VENDORTICKETNUMBER: 'TEC: SGAEWMSAP-7120', PRIORITY: 'Critical', STATUS: 'IN_PROGRESS', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-11-18 16:20:00.000', LASTMODIFIEDDATE: '2026-11-19 09:00:00.000' },
  { INCIDENTNUMBER: 'INC000000100004', ASSIGNEE: 'MARTA GIL', SUMMARY: 'Alta de usuario en el SGA', PRIORITY: 'Low', STATUS: 'PENDING', STATUSREASON: 'CLIENT_ACTION_REQUIRED', SERVICETYPE: 'User Service Request', REPORTEDDATE: '2026-11-24 12:00:00.000', LASTMODIFIEDDATE: '2026-11-25 08:30:00.000' },
  { INCIDENTNUMBER: 'INC000000100005', ASSIGNEE: 'LUIS PEREZ', SUMMARY: 'Error al cerrar la ola', PRIORITY: 'Medium', STATUS: 'ASSIGNED', SERVICETYPE: 'User Service Restoration', REPORTEDDATE: '2026-12-01 07:45:00.000', LASTMODIFIEDDATE: '2026-12-01 07:45:00.000' },
];
export const PRIMERA_APERTURA = '2025-03-10 09:00:00.000';
export const ULTIMA_MODIFICACION = '2025-06-01 10:00:00.000';
export const DESDE = '2025-06-01 04:00:00.000';
export const INC_A = { INCIDENTNUMBER: 'INC000000000001', REPORTEDDATE: '2025-01-02 09:00:00.000', LASTMODIFIEDDATE: '2025-01-02 10:00:00.000' };
export const INC_B = { INCIDENTNUMBER: 'INC000000000002', REPORTEDDATE: PRIMERA_APERTURA, LASTMODIFIEDDATE: ULTIMA_MODIFICACION };
export const INC_LENTA = { INCIDENTNUMBER: 'INC000000000001', REPORTEDDATE: '2026-02-01 10:00:00.000' };
export const SNOWFLAKE_CONFIG = { user: 'ANA@EXT.INDITEX.COM', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' };
export const FILAS_ANTIGUAS = [['INC1', '2025-01-02 09:00:00.000', '2025-02-01 10:00:00.000'], ['INC2', '', '2025-03-01 10:00:00.000'], ['INC3', '2025-04-01 00:00:00.000', 'basura']];
export const INDICES_RANGO = ['incidents_LASTMODIFIEDDATE', 'incidents_REPORTEDDATE'];
export const INC_JIRA = { INCIDENTNUMBER: 'INC000000300001', REPORTEDDATE: '2026-11-03 08:10:00.000', LASTMODIFIEDDATE: '2026-11-03 12:00:00.000', VENDORTICKETNUMBER: 'TEC: SGAEWMSAP-7037' };
export const TICKET = { created: '2026-11-03 09:00:00', resolved: '', status: 'Open', found: 1, moves: 0, team: '', hops: '[]' };
