// El estado de los Jira del seguimiento de la mesa (#136, #242), leído de Jira, SOLO LECTURA: lo único que se hace es
// GET /rest/api/2/search con el token personal (⚙️ Credenciales → Jira), de BATCH en BATCH claves. Nunca cambia nada.
// Lo usa el vigía (jira-watch.js): states(keys) → Map clave → { state, at }.
//   open: sigue abierto (o no se ha encontrado) · resolved: cerrado y solucionado · discarded: cerrado sin solucionar
//   (estado Discarded/Descartado/Rechazado o resolución «No Solucionado») · at: cuándo se resolvió, hora de Madrid.
import { madrid } from '../metrics/jira.js';

export const BATCH = 100;
const KEY = /^[A-Z][A-Z0-9]{1,20}-\d{1,8}$/;
const DISCARDED = /discard|descart|rechaz|reject|no solucionad|won.?t|duplicad/i;

// Un Jira de la búsqueda → { state, at? }
export const stateOf = (x) => {
  const f = x.fields || {};
  if (f.status?.statusCategory?.key !== 'done') return { state: 'open' };
  const discarded = DISCARDED.test(f.status?.name || '') || DISCARDED.test(f.resolution?.name || '');
  const at = madrid(f.resolutiondate).slice(0, 16);
  return { state: discarded ? 'discarded' : 'resolved', ...(at ? { at } : {}) };
};

const fail = (message) => Object.assign(new Error(message), { status: 503 });

// config: () => { baseUrl, token } (config/config.js: cleanJira). fetch: el de Node (se inyecta en las pruebas).
export const createJiraStates = ({ config, fetch = globalThis.fetch, timeoutMs = 20000 }) => {
  const ready = () => { const { baseUrl, token } = config(); return !!(baseUrl && token); };
  const search = async (keys) => {
    const { baseUrl, token } = config();
    const jql = `key in (${keys.join(', ')})`;
    const url = `${baseUrl.replace(/\/+$/, '')}/rest/api/2/search?jql=${encodeURIComponent(jql)}&fields=status,resolution,resolutiondate&maxResults=${keys.length}&validateQuery=warn`;
    const res = await fetch(url, { method: 'GET', headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw fail(`Jira respondió ${res.status}`);
    return (await res.json()).issues || [];
  };
  // keys → Map clave → { state, at? }. Sin Jira configurado, falla (el vigía lo apunta y se queda con lo último que supo).
  const states = async (keys) => {
    if (!ready()) throw fail('sin Jira configurado (⚙️ Credenciales → Jira)');
    const valid = [...new Set(keys)].filter((k) => KEY.test(k));
    const out = new Map(valid.map((k) => [k, { state: 'open' }]));
    for (let n = 0; n < valid.length; n += BATCH) {
      for (const x of await search(valid.slice(n, n + BATCH))) if (out.has(x.key)) out.set(x.key, stateOf(x));
    }
    return out;
  };
  return { ready, states };
};
