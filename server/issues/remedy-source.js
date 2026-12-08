// De dónde salen las issues: de Remedy si la persona lo tiene configurado
// (⚙️ Configuración → Conexiones → Remedy, el real o el falso), y si no, de la
// foto del CSV (source.js), como hasta ahora.
//
// La foto de Remedy se lee entera (las del grupo abiertas y las resueltas del
// último mes, con sus notas y su historial) y vale 5 minutos: el equipo acepta
// esa caché para no cargar su API. fresh() la renueva si ha caducado o si ha
// cambiado la conexión, y load() da la última, sin esperar (lo usan las rutas
// que solo buscan una issue). Si Remedy falla y ya había una foto de esa
// conexión, se sigue con ella; si no, el error llega a la persona.
//
// write() cambia una incidencia en Remedy, note() le añade una nota de trabajo y relate() la
// enlaza como hija de su padre (la recurrencia);
// las dos dan la foto por caducada, para que lo cambiado se vea ya; sin Remedy configurado no escribe nada (con el CSV,
// lo que se hace en SIA se queda en SIA).
import { FORMS } from '../remedy/client.js';
import { createSnapshot } from './snapshot.js';
import { toRow, incidentsQuery, doneQuery, byNumbers } from './remedy-rows.js';
import { toIssue } from './issue.js';
import { inOurQueue } from './team-transfer.js';
import { catalogRows, PRODUCT_FIELDS, OPERATIONAL_FIELDS } from './categorization.js';

const MAX_AGE_MS = 5 * 60000;
const CATALOG_MAX_AGE_MS = 60 * 60000;   // los catálogos de categorización apenas cambian
const MONTH_MS = 30 * 86400000;
const CHUNK = 40;   // incidencias por consulta de notas o historial: la URL no puede crecer sin fin
const EMPTY = { taken: null, issues: [] };

// remedy: el cliente (remedy/client.js); remedy.connection() dice con qué Remedy, o null si no está configurado
export const createRemedySource = ({ csv, remedy, now = () => new Date(), maxAgeMs = MAX_AGE_MS, log = () => {} }) => {
  let last = null;      // { key, at, data }
  let running = null;   // la lectura en curso: dos peticiones a la vez esperan a la misma

  const byIncident = async (form, numbers, field = 'Incident Number') => {
    const found = new Map(numbers.map((n) => [n, []]));
    for (let i = 0; i < numbers.length; i += CHUNK) {
      for (const v of await remedy.search(form, byNumbers(numbers.slice(i, i + CHUNK), field))) found.get(v[field])?.push(v);
    }
    return found;
  };
  // la recurrencia de cada una: de quién es hija (Request ID01 → 02) y sus hijas (02 → 01)
  const families = async (numbers) => {
    const [asChild, asParent] = await Promise.all([byIncident(FORMS.ASSOCIATION, numbers, 'Request ID01'), byIncident(FORMS.ASSOCIATION, numbers, 'Request ID02')]);
    return new Map(numbers.map((n) => [n, { parent: asChild.get(n)[0]?.['Request ID02'] || '', children: asParent.get(n).map((a) => a['Request ID01']) }]));
  };

  const read = async () => {
    const at = now();
    const incidents = await remedy.search(FORMS.INCIDENT, incidentsQuery(new Date(at.getTime() - MONTH_MS).toISOString()));
    const numbers = incidents.map((i) => i['Incident Number']);
    const [worklogs, audit, family] = await Promise.all([byIncident(FORMS.WORKLOG, numbers), byIncident(FORMS.AUDIT, numbers), families(numbers)]);
    if (!incidents.length) return { taken: at.toISOString(), issues: [] };
    const snapshot = createSnapshot({ now });
    for (const i of incidents) { const n = i['Incident Number']; snapshot.add(toRow(i, worklogs.get(n), audit.get(n), family.get(n))); }
    // la hora de la foto es la de la lectura: Remedy está al día. Sin las que ya no son de nuestra cola (traspasadas a
    // peticiones o a T-Systems: team-transfer.js)
    return { taken: at.toISOString(), issues: snapshot.build().issues.filter(inOurQueue) };
  };

  const fresh = async () => {
    const key = remedy.connection();
    if (!key || (last?.key === key && now() - last.at < maxAgeMs)) return;
    running ??= read()
      .then((data) => { last = { key, at: now(), data }; })
      .catch((e) => {
        if (last?.key !== key) throw e;
        log(`[sia] no se pudo leer Remedy, sigue la foto anterior: ${e.message}`);
      })
      .finally(() => { running = null; });
    await running;
  };

  // Los catálogos de categorización → { product: rows, operational: rows } (categorization.js), o
  // null sin Remedy configurado
  let catalogs = null;   // { key, at, data }
  const readCatalogs = async () => {
    const key = remedy.connection();
    if (!key) return null;
    if (catalogs?.key !== key || now() - catalogs.at >= CATALOG_MAX_AGE_MS) {
      const [product, operational] = await Promise.all([remedy.search(FORMS.PRODUCT_CATALOG), remedy.search(FORMS.OPERATIONAL_CATALOG)]);
      catalogs = { key, at: now(), data: { product: catalogRows(product, PRODUCT_FIELDS), operational: catalogRows(operational, OPERATIONAL_FIELDS) } };
    }
    return catalogs.data;
  };

  const writing = async (fn) => {
    if (!remedy.connection()) return false;
    await fn();
    if (last) last.at = -Infinity;
    return true;
  };

  // Las resueltas y cerradas de los últimos days días, de Remedy (la foto solo guarda las de la última semana),
  // como issues con su familia: los antecedentes que se pueden buscar. Valen 5 minutos por conexión y periodo.
  let done = null;   // { key, days, at, data }
  const resolved = async (days) => {
    const key = remedy.connection();
    if (!key) return null;
    if (done?.key !== key || done.days !== days || now() - done.at >= maxAgeMs) {
      const since = new Date(now().getTime() - days * 86400000).toISOString();
      const found = await remedy.search(FORMS.INCIDENT, doneQuery(since));
      const family = await families(found.map((i) => i['Incident Number']));
      done = { key, days, at: now(), data: found.map((i) => toIssue(toRow(i, [], [], family.get(i['Incident Number'])))) };
    }
    return done.data;
  };
  // Unas incidencias por su número, de Remedy ahora (las de un grupo que la foto no tiene) → Map id → issue
  const incidents = async (numbers) => {
    if (!remedy.connection() || !numbers.length) return new Map();
    const found = await byIncident(FORMS.INCIDENT, numbers);
    return new Map([...found].filter(([, list]) => list.length).map(([n, [i]]) => [n, toIssue(toRow(i))]));
  };

  return {
    fresh,
    catalogs: readCatalogs,
    resolved,
    incidents,
    // → true si se ha escrito en Remedy, false si no hay Remedy configurado
    write: (id, values) => writing(() => remedy.updateIncident(id, values)),
    note: (id, values) => writing(() => remedy.addWorklog(id, values)),
    relate: (child, parent) => writing(() => remedy.relate(child, parent)),
    // las relaciones de unas incidencias en Remedy ahora, sin la caché de la foto → Map id → { parent, children },
    // o null sin Remedy configurado (antes de relacionar hay que verlas al día)
    relations: async (numbers) => (remedy.connection() ? families(numbers) : null),
    load() {
      const key = remedy.connection();
      if (!key) return csv.load();
      return last?.key === key ? last.data : EMPTY;
    },
    // Con Remedy conectado, un CSV no cambiaría nada de lo que se ve. Se lee hasta
    // el final igualmente, para que quien lo envía reciba la respuesta y no un corte.
    async importCsv(chunks, name) {
      if (!remedy.connection()) return csv.importCsv(chunks, name);
      for await (const chunk of chunks) void chunk;
      throw Object.assign(new Error('Las issues salen de Remedy (⚙️ Configuración → Conexiones → Remedy): para usar un CSV, deja Remedy sin configurar.'), { status: 409 });
    },
  };
};
