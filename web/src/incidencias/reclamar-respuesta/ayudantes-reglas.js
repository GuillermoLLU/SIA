import { TERCERO } from '../compartido/constantes.js';

export const aQuienSeReclama = (issue) => (TERCERO[issue.reason] ? `a ${TERCERO[issue.reason]}` : 'al tercero');

export const notaDeReclamacion = (issue, mensaje) => `Reclamado ${aQuienSeReclama(issue)}: ${mensaje}`;

export const avisoDeReclamacion = (issue) => `Reclamación ${aQuienSeReclama(issue)} anotada en Seguimiento. Aún no le llega: irá por SIGLO cuando lo conectemos.`;
