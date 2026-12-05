import { CRITICIDAD, MAX_DESCRIPCION } from './constantes.js';

const origenDe = (issue) => (issue.sisu ? 'SISU' : 'SGA');

export const contexto = (issue) => [
  `Vamos a trabajar juntos la incidencia ${issue.id} de Remedy. Estos son sus datos:`,
  '',
  `- Título: ${issue.text}`,
  `- Centro: ${issue.center || 'sin código'}`,
  `- Criticidad: ${CRITICIDAD[issue.priority] || issue.priority || '—'}${issue.prio ? ' (priorizada por negocio)' : ''}`,
  `- Origen: ${origenDe(issue)}`,
  `- Estado: ${issue.status}${issue.reason ? ` (${issue.reason})` : ''}`,
  `- Categoría: ${issue.category || '—'}`,
  `- Reportada: ${issue.reported}`,
  ...(issue.vendorTicket ? [`- Ticket de proveedor: ${issue.vendorTicket}`] : []),
  ...(issue.related ? [`- Enlazadas: ${issue.related}`] : []),
  '',
  'Lo que dice el centro:',
  '"""',
  (issue.notes || 'Sin descripción.').slice(0, MAX_DESCRIPCION),
  '"""',
  '',
  'Usa el conocimiento del equipo cuando haga falta. De momento no hagas nada más:',
  `responde solo con un resumen de una línea y pregunta en qué te ayudo con ${issue.id}.`,
].join('\n');

export const presentar = (issue) => ({ texto: contexto(issue), visible: `Vamos a trabajar la incidencia ${issue.id}: ${issue.text}` });
