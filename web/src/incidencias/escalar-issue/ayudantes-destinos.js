import { MINIMOS_DE_DESARROLLO, PRIORIDADES_JIRA } from './constantes.js';

export const prioridadJira = (prioridad) => (prioridad === 'CRITICAL' || prioridad === 'HIGH' ? prioridad : 'MEDIUM');

export const etiquetaDePrioridad = (id) => PRIORIDADES_JIRA.find((prioridad) => prioridad.id === id)?.label ?? id;

export const destinoDe = (valores, destinos) => destinos.find((destino) => destino.id === valores.dest) ?? null;

export const esDesarrollo = (destino) => destino?.level === 'N3' && destino.via === 'SIGLO';

export const abreTicket = (destino) => Boolean(destino) && destino.opens !== 'none' && destino.via !== 'Correo';

export const asuntoN3 = (issue, destino) => `N3 - "${destino.project}" - ${issue.id} - ${issue.center || 'Almacén afectado'}`;

export const minimosDe = (issue, destino) => (esDesarrollo(destino) ? MINIMOS_DE_DESARROLLO.map((minimo) => (minimo.key === 'chat' ? { ...minimo, subject: asuntoN3(issue, destino) } : minimo)) : []);

export const marcados = (valores) => (valores.mins ?? '').split(',').filter(Boolean);

export const grupoDe = (destino) => {
  if (esDesarrollo(destino)) return 0;
  return destino.via === 'IOP' ? 1 : 2;
};

export const sinNivel = (nombre) => nombre.replaceAll(/\bN[23]\b\s*/g, '').replace(/\s*·\s*$/, '').trim();
