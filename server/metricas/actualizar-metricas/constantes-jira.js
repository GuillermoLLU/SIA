import { CAMPO_DE_EQUIPO } from '../../shared/jira-rest.js';

export const LOTE = 100;
export const SUELTOS = 8;
export const CAMPOS = `created,resolutiondate,status,${CAMPO_DE_EQUIPO}`;
export const ES_CAMPO_DE_EQUIPO = /^equipos?\b/i;
export const SIN_CONFIGURAR = 'Configura Jira en ⚙️ Credenciales → Jira para medir THesc, Tesc y Tesc-r.';
export const NO_LO_CONOCE = [400, 403, 404];
