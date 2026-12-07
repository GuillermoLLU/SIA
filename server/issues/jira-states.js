// El estado de los Jira de los escalados (#136), para el vigía (jira-watch.js): del Jira de la
// persona (⚙️ Credenciales → Jira; el real o el falso del entorno de pruebas, npm run entorno-falso),
// con su token y el mismo cliente que Métricas (metrics/jira.js). Sin Jira configurado, el de prueba
// del fichero (jira-mock.js).
//   resuelto: con fecha de resolución (un estado terminado), salvo que esté descartado o cancelado
//   (descartado, como en Métricas, metrics/escalation.js); lo demás y lo que no existe, abierto.
// states(keys) → Map clave → { state: 'open' | 'resolved' | 'discarded', at?, status }
import { isDiscarded } from '../metrics/escalation.js';

// «2026-11-17 08:00:00» → «2026-11-17 08:00»
const minute = (s) => String(s || '').slice(0, 16);
// un estado que por su nombre ya está terminado, aunque Jira no traiga la fecha de resolución
const FINAL_NAME = /^(resolved|resuelt[oa]|cerrad[oa]|closed|done|hecho|accepted|aceptad[oa]|finalizad[oa])$/i;
export const stateOf = (t) => {
  if (isDiscarded(t.status)) return { state: 'discarded', ...(t.resolved ? { at: minute(t.resolved) } : {}), status: t.status };
  if (t.resolved || FINAL_NAME.test(String(t.status || '').trim())) return { state: 'resolved', ...(t.resolved ? { at: minute(t.resolved) } : {}), status: t.status };
  return { state: 'open', status: t.status };
};

export const createJiraStates = ({ jira, fallback }) => ({
  async states(keys) {
    if (!jira.ready()) return fallback.states(keys);
    const { found } = await jira.tickets(keys);
    const got = new Map(found.map((t) => [t.key, stateOf(t)]));
    return new Map(keys.map((k) => [k, got.get(k) || { state: 'open' }]));
  },
});
