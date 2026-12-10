import { jiraKey } from '../../shared/jira.js';

// Su escalado (el primer Jira de su número de proveedor), si está Pendiente, con lo último que sabe el vigía de los
// escalados (estados: Map clave → { state, … }): si está resuelto, la pantalla ofrece el diagnóstico o reabrirlo
export const suJira = (issue, estados) => {
  const clave = issue.status === 'PENDING' ? jiraKey(issue.vendorTicket)?.key : null;
  return clave ? { jira: { key: clave, state: 'open', ...estados.get(clave) } } : {};
};
