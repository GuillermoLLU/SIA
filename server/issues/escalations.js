// El seguimiento de la mesa (#136): las incidencias escaladas a Jira (con un Jira en el ticket de proveedor) cuyo
// Remedy sigue abierto de nuestro lado (asignada, en curso o pendiente), de quien sean, con lo último que se sabe de
// su Jira. Son «mías» las que tengo asignadas ahora en Remedy; el equipo las ve todas.
import { jiraKey } from '../shared/jira.js';
import { sameName, brief } from './desk.js';
import { OPEN } from './resolve.js';

const waiting = (issues) => issues.filter((i) => OPEN.has(i.status)).map((i) => ({ i, k: jiraKey(i.vendorTicket) })).filter((x) => x.k);

// Los Jira que hay que mirar, sin repetir.
export const pendingKeys = (issues) => [...new Set(waiting(issues).map(({ k }) => k.key))];

// states: Map clave → { state: 'open' | 'resolved' | 'discarded', at } (sin dato, abierto).
// Dueño: el asignado de Remedy; mía, si ese asignado soy yo. claimed: si además la tengo cogida en SIA (para
// traspasarla). Primero los Jira resueltos (hay que cerrar la issue); después, lo que más lleva sin moverse.
// jiraUrl: la base de Jira de la persona (Configuración → Conexiones), para el enlace.
export const teamEscalations = (issues, claims, states, me, jiraUrl = '') => {
  const holder = new Map(claims.map((c) => [c.issue_id, c]));
  const done = (e) => (e.jira.state === 'resolved' ? 0 : 1);
  return waiting(issues).map(({ i, k }) => {
    const c = holder.get(i.id);
    return {
      ...brief(i),
      jira: { key: k.key, state: 'open', ...states.get(k.key), ...(jiraUrl ? { url: `${jiraUrl.replace(/\/+$/, '')}/browse/${k.key}` } : {}) },
      owner: i.assignee || '',
      mine: sameName(i.assignee, me.name),
      claimed: c?.user_id === me.id,
    };
  }).sort((a, b) => done(a) - done(b) || a.modified.localeCompare(b.modified));
};
