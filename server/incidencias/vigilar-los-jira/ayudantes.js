import { descartado, jiraKey } from '../../shared/jira.js';
import { ABIERTO, NOMBRE_FINAL } from './constantes.js';

export const clavesPendientes = (issues) => [...new Set(issues.filter((issue) => issue.status === 'PENDING').map((issue) => jiraKey(issue.vendorTicket)?.key).filter(Boolean))];

export const conJira = ({ baseUrl, token }) => Boolean(baseUrl && token);

const resueltoEl = (ticket) => (ticket.resolved ? { at: ticket.resolved.slice(0, 16) } : {});

// resuelto: con fecha de resolución o un estado que por su nombre ya está terminado, salvo que esté descartado o
// cancelado, como en Métricas; lo demás, abierto
export const estadoDe = (ticket) => {
  if (descartado(ticket.status)) return { state: 'discarded', ...resueltoEl(ticket), status: ticket.status };
  if (ticket.resolved || NOMBRE_FINAL.test(ticket.status.trim())) return { state: 'resolved', ...resueltoEl(ticket), status: ticket.status };
  return { state: 'open', status: ticket.status };
};

// los que Jira no conoce, abiertos
export const estadosDe = (claves, tickets) => {
  const de = new Map(tickets.map((ticket) => [ticket.key, estadoDe(ticket)]));
  return new Map(claves.map((clave) => [clave, de.get(clave) ?? ABIERTO]));
};
