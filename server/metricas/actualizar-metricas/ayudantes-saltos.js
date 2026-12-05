import { ES_CAMPO_DE_EQUIPO } from './constantes-jira.js';

const esSalto = (cambio) => cambio.field === 'project' || (ES_CAMPO_DE_EQUIPO.test(cambio.field || '') && cambio.fromString && cambio.fromString !== cambio.toString);

export const saltosDe = (historial) => (historial?.histories || []).flatMap((h) => (h.items || []).filter(esSalto).map((cambio) => [cambio.fromString || '', cambio.toString || '']));
