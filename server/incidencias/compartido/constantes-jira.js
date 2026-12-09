import { CAMPO_DE_EQUIPO } from '../../shared/jira-rest.js';

// el detalle de un ticket: lo que se enseña en SIA, con sus últimos comentarios
export const CAMPOS_DEL_DETALLE = `summary,status,priority,issuetype,project,assignee,reporter,created,updated,resolutiondate,description,comment,${CAMPO_DE_EQUIPO}`;
export const ULTIMOS_COMENTARIOS = 5;
// lo que Jira contesta de un ticket que no existe (o una clave que no es suya)
export const NO_EXISTE = [400, 404];
export const SIN_JIRA = 'Configura Jira en ⚙️ Credenciales → Jira (o enciende el Sandbox).';
export const SIN_JIRA_PARA_VER = 'Configura Jira en ⚙️ Credenciales → Jira (o enciende el Sandbox) para ver el escalado.';
