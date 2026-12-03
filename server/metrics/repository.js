// El repositorio local de incidencias: un fichero SQLite (node:sqlite) en este
// ordenador que acumula las incidencias de Remedy sin perder lo ya guardado. No sale de
// aquí ni va al repositorio de código: lleva datos de la operación. Se escribe
// directo en el fichero, sin cargarlo en memoria: crece con los años sin límite.
//
//   incidents        una fila por INCIDENTNUMBER con todas las columnas de la consulta, tal cual,
//                    y LASTUPDATE_BBDD: cuándo la actualizó SIA (no es LASTMODIFIEDDATE, que es de Remedy)
//   audit_events     AUDIT_DETAIL abierto: un cambio por fila (fecha, quién, campo, old_value, new_value)
//   worklog_entries  WORKLOG_DETAIL abierto: una nota por fila
// Las dos últimas se rehacen con cada alta o cambio y sirven para consultar por fecha
// (cambios de estado, actividad…) sin volver a leer los textos largos.
//   jira_tickets     los tickets Jira de las issues (jira.js): creación, resolución y estado, en hora de Madrid;
//                    moves, cuántas veces pasó de un equipo a otro (NULL: se pidió sin historial); hops, de cuál a cuál
//                    (JSON; NULL: no se sabe); team, su equipo
//                    asignado (NULL: se trajo antes de guardarlo); found 0, una
//                    clave que Jira no conoce (no se vuelve a pedir); fetched, cuándo se pidió
import path from 'node:path';
import { decide, auditEvents, worklogEntries } from './incidents.js';
import { bump, dated, index, q } from './repository-helpers.js';

const ID = 'INCIDENTNUMBER', UPDATED = 'LASTUPDATE_BBDD';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS incidents (${ID} TEXT PRIMARY KEY, ${UPDATED} TEXT);
  CREATE TABLE IF NOT EXISTS audit_events (incident TEXT NOT NULL, seq INTEGER NOT NULL, at TEXT, who TEXT, field TEXT, old_value TEXT, new_value TEXT, PRIMARY KEY (incident, seq));
  CREATE INDEX IF NOT EXISTS audit_at ON audit_events (at);
  CREATE INDEX IF NOT EXISTS audit_field_at ON audit_events (field, at);
  CREATE TABLE IF NOT EXISTS worklog_entries (incident TEXT NOT NULL, seq INTEGER NOT NULL, at TEXT, who TEXT, text TEXT, PRIMARY KEY (incident, seq));
  CREATE INDEX IF NOT EXISTS worklog_at ON worklog_entries (at);
  CREATE TABLE IF NOT EXISTS jira_tickets (key TEXT PRIMARY KEY, created TEXT, resolved TEXT, status TEXT, found INTEGER NOT NULL, fetched TEXT, moves INTEGER);
  CREATE TABLE IF NOT EXISTS load_floor (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS repo_version (id INTEGER PRIMARY KEY CHECK (id = 1), n INTEGER NOT NULL);
  PRAGMA user_version = 1;`;

// Las columnas que se consultan por rango o por grupo llevan índice.
const INDEXED = ['REPORTEDDATE', 'LASTRESOLUTIONDATE', 'LASTMODIFIEDDATE', 'ASSIGNEDGROUP'];

// DatabaseSync: la clase de node:sqlite (se inyecta, como el resto de dependencias).
export const createRepository = ({ DatabaseSync, file, fs, now = () => new Date() }) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.rmSync(`${file}.tmp`, { force: true });   // lo que dejó una carga cortada con el motor anterior (sql.js)
  const db = new DatabaseSync(file);
  // WAL y más caché: guardar una actualización va el doble de rápido en un fichero de gigas (medido: 2.946
  // incidencias en 9,8 s frente a 14–18 s). Deja junto al fichero sus -wal y -shm mientras está abierto.
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA cache_size = -65536;');
  db.exec(SCHEMA);
  // una base de antes de contar los cambios de equipo: la columna, vacía (esos tickets se vuelven a pedir si hace falta)
  const jiraCols = db.prepare('PRAGMA table_info(jira_tickets)').all().map((c) => c.name);
  if (!jiraCols.includes('moves')) db.exec('ALTER TABLE jira_tickets ADD COLUMN moves INTEGER');
  if (!jiraCols.includes('team')) db.exec('ALTER TABLE jira_tickets ADD COLUMN team TEXT');
  if (!jiraCols.includes('hops')) db.exec('ALTER TABLE jira_tickets ADD COLUMN hops TEXT');

  const columns = () => db.prepare('PRAGMA table_info(incidents)').all().map((c) => c.name);
  columns().filter((c) => INDEXED.includes(c)).forEach((c) => index(db, c));

  // Las columnas que no estaban (una consulta con campos nuevos) se añaden, sin tocar lo guardado.
  const ensureColumns = (names) => {
    const known = new Set(columns());
    for (const name of names) {
      if (known.has(name)) continue;
      db.exec(`ALTER TABLE incidents ADD COLUMN ${q(name)} TEXT`);
      if (INDEXED.includes(name)) index(db, name);
    }
  };

  // Una actualización es una transacción: o entra entera o no entra nada.
  // add(fila) por cada fila; commit() la confirma y rollback() la deshace.
  const begin = () => {
    db.exec('BEGIN');
    const counts = { inserted: 0, updated: 0, unchanged: 0, kept: 0 };
    let ready = null, removed = 0;

    const setup = (row) => {
      const names = Object.keys(row).filter((c) => c !== UPDATED);
      ensureColumns(names);
      const set = names.filter((c) => c !== ID);
      const cols = [...names, UPDATED];
      ready = {
        names, set,
        find: db.prepare(`SELECT * FROM incidents WHERE ${ID} = ?`),
        insert: db.prepare(`INSERT INTO incidents (${cols.map(q).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`),
        update: db.prepare(`UPDATE incidents SET ${[...set, UPDATED].map((c) => `${q(c)} = ?`).join(', ')} WHERE ${ID} = ?`),
        dropAudit: db.prepare('DELETE FROM audit_events WHERE incident = ?'),
        dropWorklog: db.prepare('DELETE FROM worklog_entries WHERE incident = ?'),
        audit: db.prepare('INSERT INTO audit_events (incident, seq, at, who, field, old_value, new_value) VALUES (?, ?, ?, ?, ?, ?, ?)'),
        worklog: db.prepare('INSERT INTO worklog_entries (incident, seq, at, who, text) VALUES (?, ?, ?, ?, ?)'),
      };
    };

    const add = (row) => {
      const id = row[ID];
      if (!id) return;
      if (!ready) setup(row);
      const { names, set, find, insert, update, dropAudit, dropWorklog, audit, worklog } = ready;
      const action = decide(find.get(id), row);
      if (action === 'keep' || action === 'same') { counts[action === 'keep' ? 'kept' : 'unchanged']++; return; }
      const stamp = now().toISOString();
      if (action === 'insert') { insert.run(...names.map((c) => row[c]), stamp); counts.inserted++; }
      else { update.run(...set.map((c) => row[c]), stamp, id); counts.updated++; }
      dropAudit.run(id); dropWorklog.run(id);
      auditEvents(row.AUDIT_DETAIL).forEach((e, n) => audit.run(id, n, e.at, e.who, e.field, e.before, e.after));
      worklogEntries(row.WORKLOG_DETAIL).forEach((e, n) => worklog.run(id, n, e.at, e.who, e.text));
    };

    return {
      add,
      // Una incidencia que ya no es del grupo (o nunca lo fue): se quita con sus cambios y notas; el informe no las usa.
      remove: (id) => {
        if (!id) return;
        db.prepare('DELETE FROM audit_events WHERE incident = ?').run(id);
        db.prepare('DELETE FROM worklog_entries WHERE incident = ?').run(id);
        if (db.prepare(`DELETE FROM incidents WHERE ${ID} = ?`).run(id).changes) removed++;
      },
      get removed() { return removed; },
      floor: (value) => db.prepare('INSERT INTO load_floor (id, value) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET value = excluded.value').run(value),
      commit: () => { if (counts.inserted || counts.updated || removed) bump(db); db.exec('COMMIT'); return counts; },
      rollback: () => db.exec('ROLLBACK'),
    };
  };

  // Las incidencias, una a una, como filas de la consulta: las columnas que no tenía (de una carga anterior) salen
  // vacías. count: cuántas son (para el avance del cálculo).
  function* incidents() {
    for (const row of db.prepare(`SELECT * FROM incidents ORDER BY ${ID}`).iterate()) {
      for (const c in row) if (row[c] === null) row[c] = '';
      yield row;
    }
  }
  const count = () => db.prepare('SELECT COUNT(*) AS n FROM incidents').get().n;

  // Las que entran en el informe (dataset.js, add): del grupo y sin avisos automáticos (la etiqueta AUTOTEC).
  // Aún sin esas columnas (nada cargado), 0.
  const reportCount = (group) => {
    if (!['ASSIGNEDGROUP', 'TAGS'].every((c) => columns().includes(c))) return 0;
    return db.prepare(`SELECT COUNT(*) AS n FROM incidents WHERE TRIM(ASSIGNEDGROUP) = ? AND (TAGS IS NULL OR TAGS NOT LIKE '%AUTOTEC%')`).get(group).n;
  };

  // El año de la primera incidencia abierta del grupo (null: no hay ninguna).
  const firstYear = (group) => {
    if (!['REPORTEDDATE', 'ASSIGNEDGROUP'].every((c) => columns().includes(c))) return null;   // aún no se ha cargado nada
    const r = db.prepare(`SELECT MIN(REPORTEDDATE) AS d FROM incidents WHERE TRIM(ASSIGNEDGROUP) = ? AND REPORTEDDATE GLOB '[0-9][0-9][0-9][0-9]-*'`).get(group);
    return r?.d ? Number(r.d.slice(0, 4)) : null;
  };

  // Desde dónde pedir a Snowflake (query.js: rangeOf): la apertura más antigua y la
  // última modificación guardadas, de todos los grupos (null: aún no hay nada).
  const extremes = () => {
    if (!['REPORTEDDATE', 'LASTMODIFIEDDATE'].every((c) => columns().includes(c))) return { first: null, last: null };
    const r = db.prepare(`SELECT ${dated('MIN', 'REPORTEDDATE')} AS first, ${dated('MAX', 'LASTMODIFIEDDATE')} AS last`).get();
    return { first: r.first ?? null, last: r.last ?? null };
  };
  const version = () => db.prepare('SELECT n FROM repo_version').get()?.n ?? 0;
  const savedFloor = () => db.prepare('SELECT value FROM load_floor').get()?.value ?? null;

  // Los tickets Jira guardados: Map clave → { created, resolved, status, found }.
  const jiraTickets = () => new Map(db.prepare('SELECT * FROM jira_tickets').all().map((t) => [t.key, t]));
  // Lo que se ha traído de Jira (found) y las claves que no conoce (missing), en una transacción.
  const saveJira = ({ found, missing }) => {
    const stamp = now().toISOString();
    // pedido sin historial (moves NULL), se queda el que ya se sabía
    const put = db.prepare(`INSERT INTO jira_tickets (key, created, resolved, status, found, fetched, moves, team, hops) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (key) DO UPDATE SET created = excluded.created, resolved = excluded.resolved, status = excluded.status, found = excluded.found,
      fetched = excluded.fetched, moves = COALESCE(excluded.moves, jira_tickets.moves), team = COALESCE(excluded.team, jira_tickets.team), hops = COALESCE(excluded.hops, jira_tickets.hops)`);
    db.exec('BEGIN');
    try {
      for (const t of found) put.run(t.key, t.created, t.resolved, t.status, 1, stamp, t.moves ?? null, t.team ?? null, t.hops ? JSON.stringify(t.hops) : null);
      for (const k of missing) put.run(k, '', '', '', 0, stamp, null, null, null);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };
  // Cuándo se trajo de Jira por última vez (null: nunca).
  const jiraFetched = () => db.prepare('SELECT MAX(fetched) AS at FROM jira_tickets').get().at ?? null;


  // Borra todas las incidencias con sus cambios y notas, y luego el WAL, para que el fichero no conserve lo borrado.
  // Por lotes (cada uno, una transacción) para poder enseñar el avance: onBatch(borradas, total). Entre lotes cede el
  // turno, para que siga atendiendo las consultas de avance.
  const clearAll = async (onBatch = () => {}, batch = 2000) => {
    const total = count();
    const next = db.prepare(`SELECT ${ID} AS id FROM incidents ORDER BY ${ID} LIMIT ?`);
    let done = 0;
    for (;;) {
      const ids = next.all(batch).map((r) => r.id);
      if (!ids.length) break;
      const marks = ids.map(() => '?').join(', ');
      db.exec('BEGIN');
      try {
        db.prepare(`DELETE FROM audit_events WHERE incident IN (${marks})`).run(...ids);
        db.prepare(`DELETE FROM worklog_entries WHERE incident IN (${marks})`).run(...ids);
        db.prepare(`DELETE FROM incidents WHERE ${ID} IN (${marks})`).run(...ids);
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      done += ids.length;
      onBatch(done, total);
      await new Promise((resolve) => setImmediate(resolve));
    }
    db.exec('DELETE FROM jira_tickets');   // los tickets de esas incidencias: sin ellas, no sirven
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  };

  return { begin, incidents, count, reportCount, firstYear, extremes, savedFloor, version, jiraTickets, saveJira, jiraFetched, clearAll, close: () => db.close() };
};
