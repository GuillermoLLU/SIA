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
// write() cambia una incidencia en Remedy y note() le añade una nota de trabajo;
// las dos dan la foto por caducada, para que lo cambiado se vea ya; sin Remedy configurado no escribe nada (con el CSV,
// lo que se hace en SIA se queda en SIA).
import { FORMS } from '../remedy/client.js';
import { createSnapshot } from './snapshot.js';
import { toRow, incidentsQuery, byNumbers } from './remedy-rows.js';

const MAX_AGE_MS = 5 * 60000;
const MONTH_MS = 30 * 86400000;
const CHUNK = 40;   // incidencias por consulta de notas o historial: la URL no puede crecer sin fin
const EMPTY = { taken: null, issues: [] };

// remedy: el cliente (remedy/client.js); remedy.connection() dice con qué Remedy, o null si no está configurado
export const createRemedySource = ({ csv, remedy, now = () => new Date(), maxAgeMs = MAX_AGE_MS, log = () => {} }) => {
  let last = null;      // { key, at, data }
  let running = null;   // la lectura en curso: dos peticiones a la vez esperan a la misma

  const byIncident = async (form, numbers) => {
    const found = new Map(numbers.map((n) => [n, []]));
    for (let i = 0; i < numbers.length; i += CHUNK) {
      for (const v of await remedy.search(form, byNumbers(numbers.slice(i, i + CHUNK)))) found.get(v['Incident Number'])?.push(v);
    }
    return found;
  };

  const read = async () => {
    const at = now();
    const incidents = await remedy.search(FORMS.INCIDENT, incidentsQuery(new Date(at.getTime() - MONTH_MS).toISOString()));
    const numbers = incidents.map((i) => i['Incident Number']);
    const [worklogs, audit] = await Promise.all([byIncident(FORMS.WORKLOG, numbers), byIncident(FORMS.AUDIT, numbers)]);
    if (!incidents.length) return { taken: at.toISOString(), issues: [] };
    const snapshot = createSnapshot({ now });
    for (const i of incidents) snapshot.add(toRow(i, worklogs.get(i['Incident Number']), audit.get(i['Incident Number'])));
    // la hora de la foto es la de la lectura: Remedy está al día
    return { taken: at.toISOString(), issues: snapshot.build().issues };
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

  const writing = async (fn) => {
    if (!remedy.connection()) return false;
    await fn();
    if (last) last.at = -Infinity;
    return true;
  };

  return {
    fresh,
    // → true si se ha escrito en Remedy, false si no hay Remedy configurado
    write: (id, values) => writing(() => remedy.updateIncident(id, values)),
    note: (id, values) => writing(() => remedy.addWorklog(id, values)),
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
