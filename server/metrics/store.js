// Los datos de las Métricas de este ordenador. Cada actualización pide a
// Snowflake las incidencias nuevas o cambiadas desde la última (query.js), las
// suma al repositorio local de incidencias (repository.js, SQLite) y de él se
// calculan las métricas (publish.js); el cálculo se guarda en <dir>/datos-f<formato>.json
// para abrir la vista al instante. Nada de esto sale de aquí ni va a la base. Antes de calcular,
// se piden a Jira los tickets escalados que aún no se tienen o seguían sin resolver
// (jira.js), para los tiempos de escalado; si Jira no responde o no está configurado,
// el informe sale igual con lo que ya había y meta.jira dice por qué.
import { checkColumns, DataError, GROUP, TEAM_PROJECT } from './dataset.js';
import { rangeOf, buildQuery, firstLoadRange } from './query.js';
import { createPublisher } from './publish.js';
import { aborted, download, refreshJira, upToDate } from './store-helpers.js';
import { csvReader } from '../shared/csv.js';

const SOURCE = 'Snowflake';
const secs = (from, to) => `${((to - from) / 1000).toFixed(1).replace('.', ',')} s`;
const num = (n) => n.toLocaleString('es-ES');

// source: { rows(sql, binds, { onConnect, onTotal }) } (snowflake.js), las filas de la consulta una a una. jira:
// { tickets(keys, { onBatch }) } (jira.js); sin él, no se pide nada a Jira. fs: el sistema de ficheros (la copia),
// now: el reloj, log: dónde se apunta cuánto tardó cada fase (el registro del bridge).
export const createMetricsStore = (dir, { repo, source, jira = null, fs, now = () => new Date(), log = () => {} }) => {
  const publisher = createPublisher({ repo, dir, fs, now });
  const ms = () => now().getTime();
  let cache;            // undefined: sin leer aún; null: no hay datos
  let task = null;
  // Mientras se actualiza, por dónde va: { phase: 'prepare' (cargar el conector) | 'connect' | 'download' | 'compute' | 'jira', done, total }.
  let progress = null;
  let abort = null;
  const cancelled = () => Object.assign(new Error('Cancelado: no ha entrado nada nuevo.'), { status: 409, cancelled: true });
  const stopped = () => Object.assign(new Error('Cancelado: lo nuevo ya está guardado y entrará en el informe en la siguiente actualización.'), { status: 409, cancelled: true });
  const cancel = () => { if (!abort) return { cancelled: false }; abort.abort(); return { cancelled: true }; };

  // Solo se guardan las del grupo; una que ya no lo es (o nunca lo fue) se quita de lo guardado. Así la base no crece
  // con incidencias que el informe no usa, y las que salen del grupo dejan de contar.
  const keep = (run, row) => {
    if (row.ASSIGNEDGROUP.trim() === GROUP) run.add(row);
    else run.remove(row.INCIDENTNUMBER);
  };
  // El avance cuenta lo que entra en el informe.
  const counted = () => { if (progress) progress.done++; };

  // Pide a Jira, siempre con su historial (si pasó de un equipo a otro: los malos escalados), las claves que no se tienen, las
  // que seguían sin resolver y las que aún no se sabe si cambiaron de equipo (moves NULL) o de cuál a cuál (hops NULL). Las que
  // Jira no conoce no se vuelven a pedir. Y las de ITSMECOM traídas antes de guardar su equipo (team NULL): a quién se escala
  // es su equipo (dataset.js).
  const syncJira = (signal) => async (keys) => {
    const saved = repo.jiraTickets();
    const ask = keys.filter((k) => { const t = saved.get(k); return !t || (t.found && !t.resolved) || (t.found && t.moves == null) || (t.found && t.team == null && k.startsWith(TEAM_PROJECT)) || (t.found && t.moves > 0 && t.hops == null); });
    progress = { phase: 'jira', done: 0, total: ask.length };
    try {
      const got = ask.length ? await Promise.race([jira.tickets(ask, { history: new Set(ask), onBatch: (n) => { progress.done = n; } }), aborted(signal)]) : { found: [], missing: [] };
      if (!got) return publisher.jiraMeta('Cancelado: el informe usa los tickets de Jira que ya había.');
      repo.saveJira(got);
      return publisher.jiraMeta();
    } catch (e) {
      return publisher.jiraMeta(e.message);
    }
  };

  // Calcula desde el repositorio y guarda la copia: lo que ve la vista. sync: pedir antes a Jira lo que falte.
  const publish = async (name, onRow, sync = null) => {
    const data = await publisher.publish(name, onRow, sync);
    cache = data;
    return data;
  };

  // La copia es eso, una copia: si falta o es de otro formato, se recalcula desde el repositorio y se guarda, para que
  // solo tarde la primera vez (y no en cada arranque). Si no se puede guardar, se sigue con lo calculado.
  const load = async () => {
    if (cache === undefined) {
      cache = publisher.read();
      if (!cache) {
        try { cache = await publisher.compute('repositorio local'); } catch { cache = null; }
        if (cache) try { publisher.save(cache); } catch { /* sin disco: la próxima vez se vuelve a calcular */ }
      }
    }
    return cache;
  };

  // Lo nuevo y lo cambiado, con los criterios de siempre (incidents.js: decide), en
  // una transacción: si algo falla, no entra nada y la siguiente lo vuelve a pedir.
  // range: { from, to } solo con la base vacía (la primera carga con un periodo elegido); con datos, se ignora.
  const update = async (range = null) => {
    if (task) throw Object.assign(new Error('Ya se está actualizando: espera a que termine.'), { status: 409 });
    task = 'update';
    abort = new AbortController();
    const { signal } = abort;
    progress = { phase: 'prepare', done: 0, total: 0 };
    const t = { start: ms() };
    try {
      const extremes = repo.extremes();
      const asked = extremes.first === null && range?.from ? firstLoadRange(range) : rangeOf({ ...extremes, floor: repo.savedFloor() });
      const { sql, binds } = buildQuery(asked);
      const run = repo.begin();
      let counts, rows = 0;
      const onConnect = () => { if (!signal.aborted) { t.connect = ms(); progress = { phase: 'connect', done: 0, total: 0 }; } };
      const onTotal = (total) => { if (!signal.aborted) { t.query = ms(); progress = { phase: 'download', done: 0, total }; } };
      const onRow = (row) => { if (!rows++) checkColumns(row); keep(run, row); progress.done++; };
      try {
        run.floor(asked.floor);
        if (!(await download(source.rows(sql, binds, { onConnect, onTotal, signal }), signal, onRow))) throw cancelled();
        counts = run.commit();
        t.saved = ms();
      } catch (e) {
        run.rollback();
        log(`[sia] la actualización no ha entrado: ${e.message}`);
        throw e;
      }
      progress = { phase: 'compute', done: 0, total: repo.reportCount(GROUP) };
      const computing = () => { if (signal.aborted) throw stopped(); counted(); };
      const previous = cache === undefined ? publisher.read() : cache;
      const keepCopy = (copy) => { publisher.save(copy); cache = copy; return copy; };
      const recompute = () => { progress = { phase: 'compute', done: 0, total: repo.reportCount(GROUP) }; return publish(SOURCE, computing); };
      const data = upToDate(previous, repo.version())
        ? await refreshJira({ repo, jira, sync: syncJira(signal), previous, recompute, keep: keepCopy })
        : await publish(SOURCE, computing, jira ? syncJira(signal) : null);
      t.done = ms();
      t.query ??= t.saved;   // una fuente que no avisa: lo que no se sabe cuenta con la fase siguiente
      t.connect ??= t.start;
      const fetched = counts.inserted + counts.updated + counts.unchanged + counts.kept;
      log(`[sia] métricas actualizadas en ${secs(t.start, t.done)}: conector ${secs(t.start, t.connect)} · conexión y consulta ${secs(t.connect, t.query)}`
        + ` · ${num(fetched)} incidencias de Snowflake (${num(counts.inserted)} nuevas, ${num(counts.updated)} actualizadas, ${num(run.removed)} quitadas por salir del grupo) en ${secs(t.query, t.saved)}`
        + ` · informe de ${num(repo.reportCount(GROUP))} incidencias y Jira en ${secs(t.saved, t.done)}`
        + (data.meta.jira.message ? ` · Jira: ${data.meta.jira.message}` : ` · ${num(data.meta.jira.tickets)} tickets de Jira`));
      return { meta: data.meta, counts, jira: data.meta.jira };
    } finally {
      task = null;
      abort = null;
      progress = null;
    }
  };

  // Un CSV de la consulta de Remedy (completa, con notas e historial), cargado a mano. Sus filas pasan por las
  // mismas reglas que las de Snowflake (incidents.js: decide): es una foto, así que no pisa lo guardado más
  // reciente. Una transacción, como la actualización; luego se recalcula el informe.
  // bytes: el tamaño del fichero (la cabecera Content-Length), para el avance; 0 si no se sabe.
  const importCsv = async (chunks, name, bytes = 0) => {
    if (task) throw Object.assign(new Error('Ya se está cargando: espera a que termine.'), { status: 409 });
    task = 'csv';
    abort = new AbortController();
    const { signal } = abort;
    progress = { phase: 'download', done: 0, total: bytes, unit: 'bytes' };
    try {
      const run = repo.begin();
      let rows = 0, counts;
      try {
        const reader = csvReader((row) => { if (!rows++) checkColumns(row); keep(run, row); });
        for await (const chunk of chunks) {
          if (signal.aborted) throw cancelled();
          reader.push(chunk);
          progress.done += Buffer.byteLength(chunk);
        }
        reader.end();
        if (!rows) throw new DataError('Ese CSV no tiene filas.');
        counts = run.commit();
        abort = null;
      } catch (e) {
        run.rollback();
        log(`[sia] la carga del CSV «${name}» no ha entrado: ${e.message}`);
        throw e;
      }
      progress = { phase: 'compute', done: 0, total: repo.reportCount(GROUP) };
      const data = await publish(name, counted);
      return { meta: data.meta, counts };
    } finally {
      task = null;
      abort = null;
      progress = null;
    }
  };

  // Borra todo lo guardado en este ordenador (la base local y su copia calculada). Snowflake no se toca.
  // Con el avance de lo borrado (progress: { phase: 'clear', done, total }), igual que las otras tareas.
  const clear = async () => {
    if (task) throw Object.assign(new Error('Hay una carga en marcha: espera a que termine.'), { status: 409 });
    task = 'clear';
    progress = { phase: 'clear', done: 0, total: repo.count() };
    try {
      await repo.clearAll((done, total) => { progress = { phase: 'clear', done, total }; });
      publisher.remove();
      cache = null;
      return { cleared: true };
    } finally {
      task = null;
      progress = null;
    }
  };

  // ¿Se puede actualizar desde Snowflake? Antes de enseñar el avance (la VPN): si no, el error que lo explica.
  return { load, update, importCsv, cancel, clear, ready: () => source.ready(), progress: () => progress, task: () => task };
};
