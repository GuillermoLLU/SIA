// Escalados parecidos en Jira al abrir Escalar (#172, reunión del 17/11/2026), SOLO LECTURA: lo único que se hace
// contra Jira es GET /rest/api/2/search, con el token personal de quien escala (⚙️ Credenciales → Jira). Nunca crea,
// comenta ni cambia nada.
//
// Qué se busca: los escalados de soporte abiertos (en N3, con la etiqueta SIGLO_INC; en ITSMECOM, los de tipo
// Incidente) en los proyectos del origen de la incidencia (los manda la web, del catálogo), que sean del mismo centro
// (los escalados llevan el centro en el título: «INC… - 100814 High …») o que hablen de lo mismo (las palabras del
// problema, todas a la vez: text ~ "a b"). Después se ordenan aquí: mismo centro, mismo módulo (los proyectos «near»
// que manda la web: los del módulo de la incidencia) y cuántas palabras del problema comparten.

import { INDRA } from '../metrics/companies.js';
const PROJECT = /^[A-Z][A-Z0-9]{1,20}$/;
const CENTER = /^\d{4,7}$/;
export const FETCH = 30;   // los que se piden a Jira; se ordenan aquí
export const LIMIT = 8;    // los que se enseñan
const KEYWORDS = 3;
const TEAM = 'customfield_18260';
const FIELDS = `summary,status,priority,created,updated,description,comment,${TEAM}`;

// Palabras que no dicen nada del problema: las del método, las de relleno y las de cualquier centro.
const STOP = new Set(`incidencia incidencias prueba revisar escalar escalado centro centros reporta reportan indica indican
  error errores problema problemas fallo falla fallan funciona sistema cliente usuario usuarios desde para cuando donde
  todos todas este esta estos estas tras sobre entre hasta pero porque como tiene tienen hace hacen están esta puede
  pueden según buenas buenos tardes días gracias saludo saludos favor equipo taller reop ecom online returns almacen
  almacén tienda zara pull bear massimo dutti oysho stradivarius bershka lefties home high medium critical`.split(/\s+/));

const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Lo que cuenta el problema: lo que va tras « - » en el título de Remedy (si lo hay) y lo que escribió el centro.
// → hasta KEYWORDS palabras de 4 letras o más, sin las de relleno ni las del nombre del centro.
export const keywordsOf = (issue) => {
  const [place, ...rest] = String(issue.text || '').split(' - ');
  const placeWords = new Set(fold(place).split(/[^a-z0-9]+/));
  const words = fold(`${rest.join(' ')} ${String(issue.notes || '').slice(0, 400)}`).split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !STOP.has(w) && !placeWords.has(w));
  return [...new Set(words)].slice(0, KEYWORDS);
};

// Solo incidencias: en los N3, el tipo «Incidencia» (id 1: el nombre de JQL no es el que se ve) y, de esas, las de
// soporte (SIGLO_INC); en ITSMECOM, que no tiene ese tipo, su equivalente, «Incidente». Ni historias ni tareas.
const SUPPORT_INCIDENTS = '((labels = SIGLO_INC AND issuetype = 1) OR (project = ITSMECOM AND issuetype = Incidente))';
// Y solo los abiertos desde un Remedy del equipo: su informador es el técnico que lo escaló (su usuario de Remedy es el
// de Jira), y tiene que ser del equipo Indra (la lista de Métricas, metrics/companies.js). Los de otros equipos, o vivos
// por error, no cuentan.
const BY_TEAM = `reporter in (${[...INDRA].map((u) => u.toLowerCase()).join(', ')})`;
// Y abiertos hace como mucho tres meses: los más antiguos pueden seguir vivos por error de otros equipos.
export const RECENT = 'created >= -90d';

// La segunda revisión (paso «Segunda revisión» de Escalar): todo lo abierto ahora en el proyecto elegido, para que el
// técnico vea lo que hay, de todos los centros. Solo incidencias (tipo 1, «Incidencia», en los N3; «Incidente» en
// ITSMECOM); en ITSMECOM, solo las del Equipo Asignado del destino.
const TEAM_CODE = /^[a-z0-9_.-]{3,80}$/i;
export const REVIEW_LIMIT = 100;
export const reviewJql = ({ project, team = '' }) => {
  if (!PROJECT.test(project || '')) return null;
  const parts = [`project = ${project}`, 'statusCategory != Done', RECENT, BY_TEAM, project === 'ITSMECOM' ? 'issuetype = Incidente' : 'issuetype = 1'];
  if (TEAM_CODE.test(team)) parts.push(`cf[18260] = ${quote(team)}`);
  return `${parts.join(' AND ')} ORDER BY updated DESC`;
};

// La consulta → texto JQL. projects: dónde buscar; center: el centro de la incidencia; words: keywordsOf.
const quote = (s) => `"${String(s).replace(/["\\]/g, '')}"`;   // también la usa reviewJql, más arriba
export const jqlOf = ({ projects, center, words }) => {
  const match = [CENTER.test(center || '') && `summary ~ ${quote(center)}`, words.length && `text ~ ${quote(words.join(' '))}`].filter(Boolean);
  if (!projects.length || !match.length) return null;
  return `project in (${projects.join(', ')}) AND statusCategory != Done AND ${RECENT} AND ${BY_TEAM} AND ${SUPPORT_INCIDENTS}`
    + ` AND (${match.join(' OR ')}) ORDER BY updated DESC`;
};

// «2026-02-03T10:15:30.000+0100» → «2026-02-03 10:15» (lo que enseña la web con when()).
const minute = (iso) => String(iso || '').replace('T', ' ').slice(0, 16);
const clip = (s, n) => { const t = String(s || '').replace(/\s+\n/g, '\n').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

// Un ticket de Jira → lo que enseña Escalar (como los de prueba de escalate-mock.js), con por qué ha salido y su
// puntuación. waiting: las incidencias de la foto que ya esperan a ese ticket.
export const ticketOf = (x, { center, near, words, waiting }) => {
  const f = x.fields || {}, project = x.key.split('-')[0];
  const text = fold(`${f.summary} ${f.description || ''}`);
  const shared = words.filter((w) => text.includes(w));
  const sameCenter = CENTER.test(center || '') && String(f.summary || '').includes(center);
  const sameModule = near.includes(project);
  const last = (f.comment?.comments || []).at(-1);
  const why = [sameCenter && 'Mismo centro', sameModule && 'Mismo módulo', shared.length && `Resumen parecido (${shared.join(', ')})`].filter(Boolean);
  return {
    ticket: x.key, project, team: f[TEAM]?.name || f[TEAM]?.value || '', title: f.summary || '', state: f.status?.name || '',
    priority: f.priority?.name || '', since: minute(f.created), moved: minute(f.updated), description: clip(f.description, 600),
    comment: last ? { by: last.author?.displayName || '', at: minute(last.created), text: clip(last.body, 400) } : null,
    waiting, issues: waiting.length, why: why.length ? why : ['Texto parecido'],
    score: (sameCenter ? 4 : 0) + (sameModule ? 2 : 0) + shared.length,
  };
};

const fail = (message, status = 503) => Object.assign(new Error(message), { status });
const explain = (e) => {
  if (e.status === 401 || e.status === 403) return fail('Jira ha rechazado el token: revísalo en ⚙️ Credenciales → Jira.');
  if (e.status === 400) return fail('Jira no ha aceptado la búsqueda.');
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|abort|fetch failed|CERT|certificate/i.test(`${e?.name} ${e?.code} ${e?.message} ${e?.cause?.code}`)) {
    return fail('No se llega a Jira: comprueba la VPN y la URL en ⚙️ Credenciales → Jira.');
  }
  return fail(`Jira: ${e?.message || 'error desconocido'}`);
};

// config: () => { baseUrl, token } (config/config.js: cleanJira). fetch: el de Node (se inyecta en las pruebas).
export const createJiraSimilar = ({ config, fetch = globalThis.fetch, timeoutMs = 15000 }) => {
  const ready = () => { const { baseUrl, token } = config(); return !!(baseUrl && token); };
  // Solo lectura: la única llamada, un GET a la búsqueda.
  const search = async (jql, max = FETCH) => {
    const { baseUrl, token } = config();
    const url = `${baseUrl.replace(/\/+$/, '')}/rest/api/2/search?jql=${encodeURIComponent(jql)}&fields=${FIELDS}&maxResults=${max}&validateQuery=warn`;
    const res = await fetch(url, { method: 'GET', headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    return (await res.json()).issues || [];
  };

  // issue: la de la foto · projects y near: de la web (el catálogo) · waitingOf(key): las de la foto que esperan a
  // ese ticket. → [ticket] (como ticketOf, sin score), los LIMIT más parecidos.
  const similar = async (issue, { projects, near = [] }, waitingOf = () => []) => {
    if (!ready()) throw fail('Configura Jira en ⚙️ Credenciales → Jira para buscar escalados parecidos.', 400);
    const scope = projects.filter((p) => PROJECT.test(p)), words = keywordsOf(issue);
    const jql = jqlOf({ projects: scope, center: issue.center, words });
    if (!jql) return [];
    let found;
    try { found = await search(jql); } catch (e) { throw explain(e); }
    return found
      .map((x) => ticketOf(x, { center: issue.center, near, words, waiting: waitingOf(x.key) }))
      .sort((a, b) => b.score - a.score || b.moved.localeCompare(a.moved))
      .slice(0, LIMIT)
      .map(({ score, ...t }) => t);
  };

  // La segunda revisión: lo abierto en un proyecto (reviewJql) → [ticket] (como ticketOf, sin por qué ni score).
  const review = async ({ project, team }, waitingOf = () => []) => {
    if (!ready()) throw fail('Configura Jira en ⚙️ Credenciales → Jira para ver lo abierto en el proyecto.', 400);
    const jql = reviewJql({ project, team });
    if (!jql) return [];
    let found;
    try { found = await search(jql, REVIEW_LIMIT); } catch (e) { throw explain(e); }
    return found.map((x) => { const { score, ...t } = ticketOf(x, { center: '', near: [], words: [], waiting: waitingOf(x.key) }); return { ...t, why: [] }; });
  };

  // El detalle de un escalado del seguimiento: un Jira por su clave (solo lectura) → ticket (como ticketOf) | null.
  const KEY = /^[A-Z][A-Z0-9]{1,20}-\d{1,8}$/;
  const detail = async (key, waitingOf = () => []) => {
    if (!ready()) throw fail('Configura Jira en ⚙️ Credenciales → Jira para ver el detalle del escalado.', 400);
    if (!KEY.test(key || '')) return null;
    let found;
    try { found = await search(`key = ${key}`, 1); } catch (e) { throw explain(e); }
    if (!found.length) return null;
    const { score, ...t } = ticketOf(found[0], { center: '', near: [], words: [], waiting: waitingOf(found[0].key) });
    return { ...t, why: [] };
  };

  return { ready, similar, review, detail };
};
