import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../../', import.meta.url));
export const LISTA = /Ctrl\+C/;
export const REVISION = /SIA en revisión: (\S+)\s+Cuenta: (\S+) · contraseña: (\S+)/;
export const E2E = { timeout: 120000 };
export const ESPERA_FASE_MS = 60000;
export const FASE_CONECTAR = 'Conectar con Snowflake';
export const FASE_JIRA = 'Traer los tickets de Jira';
export const CHROME = { channel: 'chrome', headless: true, args: ['--no-proxy-server'] };
export const BOTON = 'Actualizar métricas';
export const AVANCE = { phase: 'connect', done: 0, total: 0 };
export const AVISO_JIRA = 'Jira: Cancelado: el informe usa los tickets de Jira que ya había';
