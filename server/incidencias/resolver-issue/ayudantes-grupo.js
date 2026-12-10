import { jiraKey } from '../../shared/jira.js';
import { comparadorDe } from '../compartido/ayudantes-cola.js';
import { REGLA_BASICA } from '../compartido/constantes-criterios.js';
import { ABIERTAS } from '../compartido/constantes.js';

// Las que dependen del mismo escalado que la que se resuelve, para seguir resolviendo el grupo: si su escalado (el primer
// Jira de su número de proveedor) ya está resuelto, según lo último que sabe el vigía de los escalados (estados: Map
// clave → { state, … }), las demás abiertas con ese mismo Jira, de quien sean, en el orden de la regla básica (las más
// antiguas de mayor prioridad primero) → { key, issues: [{ id, text }] }, o null si no hay ninguna o no toca
export const grupoDelEscalado = (issues, issue, estados, ahora) => {
  const clave = jiraKey(issue.vendorTicket)?.key;
  if (estados.get(clave)?.state !== 'resolved') return null;
  const otras = issues.filter((otra) => otra.id !== issue.id && ABIERTAS.has(otra.status) && jiraKey(otra.vendorTicket)?.key === clave);
  if (!otras.length) return null;
  return { key: clave, issues: otras.sort(comparadorDe(REGLA_BASICA.criteria, ahora)).map(({ id, text }) => ({ id, text })) };
};
