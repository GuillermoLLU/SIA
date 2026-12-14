import { TERCERO } from '../compartido/constantes.js';
import { FALTA_LO_QUE_SE_RECLAMA } from './constantes.js';

export const aQuienSeReclama = (issue) => (TERCERO[issue.reason] ? `a ${TERCERO[issue.reason]}` : 'al tercero');

export const loQueFalta = (texto) => (/\S/.test(texto) ? '' : FALTA_LO_QUE_SE_RECLAMA);

export const avisoDeLaReclamacion = (issue) => `Pendiente la reclamación ${aQuienSeReclama(issue)} de ${issue.id}: actualizar el Jira y dejar la nota en Remedy aún no está integrado.`;
