// De dónde salen las issues: de Remedy si la persona lo tiene configurado
// (⚙️ Configuración → Conexiones → Remedy, el real o el falso), y si no, de la
// foto del CSV (source.js), como hasta ahora.
//
// La foto de Remedy se lee entera (las del grupo abiertas y las resueltas de la
// última semana, con sus notas y su historial: solo los campos que usa SIA) y vale 5 minutos: el equipo acepta
// esa caché para no cargar su API. fresh() la renueva si ha caducado o si ha
// cambiado la conexión, y load() da la última, sin esperar (lo usan las rutas
// que solo buscan una issue). Si Remedy falla y ya había una foto de esa
// conexión, se sigue con ella; si no, el error llega a la persona.
//
// Cada 5 minutos se piden solo los cambios (update); cada hora, la foto entera otra vez.
//
// write() cambia una incidencia en Remedy, note() le añade una nota de trabajo y relate() la
// enlaza como hija de su padre (la recurrencia);
// después, lo cambiado se relee suelto, para que se vea ya; sin Remedy configurado no escribe nada (con el CSV,
// lo que se hace en SIA se queda en SIA).
import { FORMS } from '../remedy/client.js';
import { createSnapshot, KEEP_DONE_DAYS, keeps, doneSince } from './snapshot.js';
import { toRow, incidentsQuery, changedQuery, doneQuery, byNumbers, READ_FIELDS } from './remedy-rows.js';
import { toIssue } from './issue.js';
import { inOurQueue } from './team-transfer.js';
import { catalogRows, PRODUCT_FIELDS, OPERATIONAL_FIELDS } from './categorization.js';

const MAX_AGE_MS = 5 * 60000;
const CATALOG_MAX_AGE_MS = 60 * 60000;   // los catálogos de categorización apenas cambian
const DAY_MS = 86400000;
const PARALLEL = 4;   // lotes a la vez de cada búsqueda
const FULL_MS = 60 * 60000;   // entre lecturas completas, solo lo que cambia (update)
const MARGIN_MS = 2 * 60000;   // lo cambiado se pide desde un poco antes de la lectura anterior
const CHUNK = 40;   // incidencias por consulta de notas o historial: la URL no puede crecer sin fin
const EMPTY = { taken: null, issues: [] };

// remedy: el cliente (remedy/client.js); remedy.connection() dice con qué Remedy, o null si no está configurado
export const createRemedySource = ({ csv, remedy, now = () => new Date(), maxAgeMs = MAX_AGE_MS, log = () => {} }) => {
  let last = null;      // { key, at, data }
  let running = null;   // la lectura en curso: dos peticiones a la vez esperan a la misma

  // Buscar pidiendo solo los campos que se usan; si ese Remedy no los acepta (un campo que su formulario no tiene),
  // se pide todo, y ya no se vuelve a intentar con esa conexión
  let allFields = null;   // la conexión que no acepta fields
  const search = async (form, q, fields) => {
    const key = remedy.connection();
    if (!fields || allFields === key) return remedy.search(form, q);
    try { return await remedy.search(form, q, { fields }); } catch (e) {
      if (!(e.status >= 400 && e.status < 500 && e.status !== 401)) throw e;
      log(`[sia] Remedy no acepta pedir solo unos campos (${e.message}): se piden todos`);
      allFields = key;
      return remedy.search(form, q);
    }
  };
  // por lotes de CHUNK, PARALLEL a la vez: ni una URL sin fin ni cientos de peticiones seguidas
  const byIncident = async (form, numbers, field = 'Incident Number', fields) => {
    const found = new Map(numbers.map((n) => [n, []]));
    const chunks = [];
    for (let i = 0; i < numbers.length; i += CHUNK) chunks.push(numbers.slice(i, i + CHUNK));
    const next = async () => {
      for (let c = chunks.shift(); c; c = chunks.shift()) {
        for (const v of await search(form, byNumbers(c, field), fields)) found.get(v[field])?.push(v);
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, chunks.length) }, next));
    return found;
  };
  // la recurrencia de cada una: de quién es hija (Request ID01 → 02) y sus hijas (02 → 01)
  const families = async (numbers) => {
    const [asChild, asParent] = await Promise.all([byIncident(FORMS.ASSOCIATION, numbers, 'Request ID01', READ_FIELDS.association), byIncident(FORMS.ASSOCIATION, numbers, 'Request ID02', READ_FIELDS.association)]);
    return new Map(numbers.map((n) => [n, { parent: asChild.get(n)[0]?.['Request ID02'] || '', children: asParent.get(n).map((a) => a['Request ID01']) }]));
  };

  const read = async () => {
    const at = now();
    // las resueltas, solo las que se queda la foto (snapshot.js: las de los últimos KEEP_DONE_DAYS días, contados desde el
    // principio del día): de las demás no hace falta leer notas ni historial
    const incidents = await search(FORMS.INCIDENT, incidentsQuery(new Date(at.getTime() - (KEEP_DONE_DAYS + 1) * DAY_MS).toISOString()), READ_FIELDS.incident);
    const numbers = incidents.map((i) => i['Incident Number']);
    const [worklogs, audit, family] = await Promise.all([
      byIncident(FORMS.WORKLOG, numbers, 'Incident Number', READ_FIELDS.worklog), byIncident(FORMS.AUDIT, numbers, 'Incident Number', READ_FIELDS.audit), families(numbers),
    ]);
    if (!incidents.length) return { taken: at.toISOString(), issues: [] };
    const snapshot = createSnapshot({ now });
    for (const i of incidents) { const n = i['Incident Number']; snapshot.add(toRow(i, worklogs.get(n), audit.get(n), family.get(n))); }
    // la hora de la foto es la de la lectura: Remedy está al día. Sin las que ya no son de nuestra cola (traspasadas a
    // peticiones o a T-Systems: team-transfer.js)
    return { taken: at.toISOString(), issues: snapshot.build().issues.filter(inOurQueue) };
  };

  // Unas incidencias leídas sueltas, enteras (con notas, historial y familia) → Map número → issue, o null si la foto ya
  // no se queda con ella (de otro grupo, resuelta hace más de una semana o fuera de nuestra cola)
  const readSome = async (numbers) => {
    const [incidents, worklogs, audit, family] = await Promise.all([
      byIncident(FORMS.INCIDENT, numbers, 'Incident Number', READ_FIELDS.incident), byIncident(FORMS.WORKLOG, numbers, 'Incident Number', READ_FIELDS.worklog),
      byIncident(FORMS.AUDIT, numbers, 'Incident Number', READ_FIELDS.audit), families(numbers),
    ]);
    const since = doneSince(now());
    return new Map(numbers.map((n) => {
      const [i] = incidents.get(n);
      const issue = i && toIssue(toRow(i, worklogs.get(n), audit.get(n), family.get(n)));
      return [n, issue && keeps(issue, since) && inOurQueue(issue) ? issue : null];
    }));
  };
  // la foto con esas incidencias releídas: las que siguen, en su sitio; las nuevas, al final; las que no, fuera
  const merged = (data, fresh) => {
    const known = new Set(data.issues.map((i) => i.id));
    return {
      ...data,
      issues: [...data.issues.map((i) => (fresh.has(i.id) ? fresh.get(i.id) : i)), ...[...fresh.values()].filter((i) => i && !known.has(i.id))].filter(Boolean),
    };
  };

  // La recarga incremental: solo lo que ha cambiado desde la lectura anterior (con un margen por si los relojes no van
  // iguales): las incidencias del grupo modificadas (un cambio de campo, que también deja su historial) y las de la foto
  // con notas nuevas, releídas enteras. Lo que esta no ve (una que otro saca del grupo, una relación hecha fuera de SIA,
  // las resueltas que dejan de contar) lo arregla la lectura completa, cada FULL_MS.
  const update = async (prev) => {
    const at = now();
    const since = new Date(prev.read.getTime() - MARGIN_MS).toISOString();
    const [modified, noted] = await Promise.all([
      search(FORMS.INCIDENT, changedQuery(since), ['Incident Number']),
      search(FORMS.WORKLOG, `'Submit Date' >= "${since}"`, ['Incident Number']),
    ]);
    const known = new Set(prev.data.issues.map((i) => i.id));
    const numbers = [...new Set([...modified.map((i) => i['Incident Number']), ...noted.map((w) => w['Incident Number']).filter((n) => known.has(n))])];
    const data = numbers.length ? merged(prev.data, await readSome(numbers)) : prev.data;
    return { read: at, full: prev.full, data: { ...data, taken: at.toISOString() } };
  };

  // Lo que SIA escribe mientras se lee la foto: al acabar, se relee, para que la lectura (empezada antes) no lo pise
  const touched = new Set();
  const fresh = async () => {
    const key = remedy.connection();
    if (!key || (last?.key === key && now() - last.at < maxAgeMs)) return;
    const prev = last?.key === key && now() - last.full < FULL_MS ? last : null;
    if (!running) touched.clear();
    running ??= (prev ? update(prev) : read().then((data) => ({ read: now(), full: now(), data })))
      .then(async ({ read: at, full, data }) => {
        const again = [...touched];
        last = { key, at: now(), read: at, full, data: again.length ? merged(data, await readSome(again)) : data };
      })
      .catch((e) => {
        if (last?.key !== key) throw e;
        log(`[sia] no se pudo leer Remedy, sigue la foto anterior: ${e.message}`);
      })
      .finally(() => { running = null; });
    await running;
  };
  // tras escribir en una incidencia: releerla ya, sin esperar a la siguiente lectura; si no se puede, la foto caduca
  const reread = async (numbers) => {
    if (running) numbers.forEach((n) => touched.add(n));
    const key = remedy.connection();
    if (last?.key !== key) return;
    try { last = { ...last, data: merged(last.data, await readSome(numbers)) }; } catch (e) {
      log(`[sia] no se pudo releer ${numbers.join(', ')} en Remedy: ${e.message}`);
      last.at = -Infinity;
    }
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

  const writing = async (fn, numbers) => {
    if (!remedy.connection()) return false;
    await fn();
    await reread(numbers);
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
      const found = await search(FORMS.INCIDENT, doneQuery(since), READ_FIELDS.incident);
      const family = await families(found.map((i) => i['Incident Number']));
      done = { key, days, at: now(), data: found.map((i) => toIssue(toRow(i, [], [], family.get(i['Incident Number'])))) };
    }
    return done.data;
  };
  // Unas incidencias por su número, de Remedy ahora (las de un grupo que la foto no tiene) → Map id → issue
  const incidents = async (numbers) => {
    if (!remedy.connection() || !numbers.length) return new Map();
    const found = await byIncident(FORMS.INCIDENT, numbers, 'Incident Number', READ_FIELDS.incident);
    return new Map([...found].filter(([, list]) => list.length).map(([n, [i]]) => [n, toIssue(toRow(i))]));
  };

  return {
    fresh,
    catalogs: readCatalogs,
    resolved,
    incidents,
    // → true si se ha escrito en Remedy, false si no hay Remedy configurado
    write: (id, values) => writing(() => remedy.updateIncident(id, values), [id]),
    note: (id, values) => writing(() => remedy.addWorklog(id, values), [id]),
    relate: (child, parent) => writing(() => remedy.relate(child, parent), [child, parent]),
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
