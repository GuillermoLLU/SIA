import { TERCEROS } from './constantes.js';

export const aQuienSeReclama = (issue) => (TERCEROS[issue.reason] ? `a ${TERCEROS[issue.reason]}` : 'al tercero');

export const notaDeReclamacion = (issue, mensaje) => `Reclamado ${aQuienSeReclama(issue)}: ${mensaje}`;

// el aviso, con lo que dice el bridge: su aviso o si se comentó en su Jira
export const avisoDeReclamacion = (issue, hecho) => hecho.warning || `Reclamación ${aQuienSeReclama(issue)} anotada en Seguimiento${hecho.jira === 'commented' ? ` y comentada en ${hecho.key}` : ' y en Remedy'}.`;

// la reclamación en el bridge: la nota (a quién y qué) y el mensaje, que con el Sandbox se comenta en su Jira
export const reclamacionDe = (issue, mensaje) => ({ note: notaDeReclamacion(issue, mensaje), message: mensaje });
