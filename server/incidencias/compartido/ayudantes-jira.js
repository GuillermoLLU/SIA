import { CAMPO_DE_EQUIPO, enHoraDeMadrid } from '../../shared/jira-rest.js';
import { ULTIMOS_COMENTARIOS } from './constantes-jira.js';

const nombre = (persona) => persona?.displayName || persona?.name || '';

// El detalle de un ticket (la respuesta de Jira) → { key, summary, status, done, priority, type, project, team,
// assignee, reporter, created, updated, resolved, description, comments: [{ by, at, text }] (los últimos, el más
// reciente primero), total }. done: si su estado es de la categoría terminada
export const detalleDe = ({ key, fields: f = {} }) => {
  const comentarios = f.comment?.comments || [];
  return {
    key, summary: f.summary || '', status: f.status?.name || '', done: f.status?.statusCategory?.key === 'done',
    priority: f.priority?.name || '', type: f.issuetype?.name || '', project: f.project?.name || f.project?.key || '',
    team: nombre(f[CAMPO_DE_EQUIPO]) || f[CAMPO_DE_EQUIPO]?.value || '', assignee: f.assignee?.displayName || '', reporter: f.reporter?.displayName || '',
    created: enHoraDeMadrid(f.created), updated: enHoraDeMadrid(f.updated), resolved: enHoraDeMadrid(f.resolutiondate), description: f.description || '',
    comments: comentarios.slice(-ULTIMOS_COMENTARIOS).reverse().map((c) => ({ by: nombre(c.author), at: enHoraDeMadrid(c.created), text: c.body || '' })),
    total: comentarios.length,
  };
};

// Las transiciones de un ticket (la respuesta de Jira) → [{ id, name, to: { name, category } }]
export const transicionesDe = (respuesta) => (respuesta?.transitions || [])
  .map((t) => ({ id: String(t.id), name: t.name || '', to: { name: t.to?.name || '', category: t.to?.statusCategory?.key || '' } }));
