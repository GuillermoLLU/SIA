import path from 'node:path';
import { entries } from '../../shared/remedy-entries.js';
import { GRUPO } from './constantes.js';
import { comprobarColumnas } from './ayudantes-columnas.js';
import { decidir } from './ayudantes-decidir.js';
import { cambiosDeAuditoria } from './ayudantes-auditoria.js';
import { ACTUALIZADA, CAMPOS_NUEVOS_DE_JIRA, CUENTA_DE, ESQUEMA, ID, INDEXADAS } from './constantes-repositorio.js';

const entreComillas = (nombre) => `"${nombre.replaceAll('"', '""')}"`;

export const columnasDe = (db, tabla) => db.prepare(`PRAGMA table_info(${tabla})`).all().map((columna) => columna.name);

export const abrirBase = ({ DatabaseSync, fichero, fs }) => {
  fs.mkdirSync(path.dirname(fichero), { recursive: true });
  fs.rmSync(`${fichero}.tmp`, { force: true });
  const db = new DatabaseSync(fichero);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA cache_size = -65536;');
  db.exec(ESQUEMA);
  const deJira = columnasDe(db, 'jira_tickets');
  CAMPOS_NUEVOS_DE_JIRA.filter(([campo]) => !deJira.includes(campo)).forEach(([campo, tipo]) => db.exec(`ALTER TABLE jira_tickets ADD COLUMN ${campo} ${tipo}`));
  return db;
};

const anadirColumna = (db, nombre) => {
  db.exec(`ALTER TABLE incidents ADD COLUMN ${entreComillas(nombre)} TEXT`);
  if (INDEXADAS.includes(nombre)) db.exec(`CREATE INDEX IF NOT EXISTS ${entreComillas(`incidents_${nombre}`)} ON incidents (${entreComillas(nombre)})`);
};

const sentenciasPara = (db, fila) => {
  const nombres = Object.keys(fila).filter((columna) => columna !== ACTUALIZADA);
  const conocidas = new Set(columnasDe(db, 'incidents'));
  nombres.filter((nombre) => !conocidas.has(nombre)).forEach((nombre) => anadirColumna(db, nombre));
  const cambian = nombres.filter((columna) => columna !== ID), todas = [...nombres, ACTUALIZADA];
  return {
    nombres, cambian,
    buscar: db.prepare(`SELECT * FROM incidents WHERE ${ID} = ?`),
    insertar: db.prepare(`INSERT INTO incidents (${todas.map(entreComillas).join(', ')}) VALUES (${todas.map(() => '?').join(', ')})`),
    actualizar: db.prepare(`UPDATE incidents SET ${[...cambian, ACTUALIZADA].map((columna) => `${entreComillas(columna)} = ?`).join(', ')} WHERE ${ID} = ?`),
    olvidarCambios: db.prepare('DELETE FROM audit_events WHERE incident = ?'),
    olvidarNotas: db.prepare('DELETE FROM worklog_entries WHERE incident = ?'),
    cambio: db.prepare('INSERT INTO audit_events (incident, seq, at, who, field, old_value, new_value) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    nota: db.prepare('INSERT INTO worklog_entries (incident, seq, at, who, text) VALUES (?, ?, ?, ?, ?)'),
  };
};

const escribirFila = (s, fila, accion, sello) => {
  const id = fila[ID];
  if (accion === 'insert') s.insertar.run(...s.nombres.map((columna) => fila[columna]), sello);
  else s.actualizar.run(...s.cambian.map((columna) => fila[columna]), sello, id);
  s.olvidarCambios.run(id);
  s.olvidarNotas.run(id);
  cambiosDeAuditoria(fila.AUDIT_DETAIL).forEach((e, n) => s.cambio.run(id, n, e.at, e.who, e.field, e.before, e.after));
  entries(fila.WORKLOG_DETAIL).forEach((e, n) => s.nota.run(id, n, e.at, e.who, e.text));
};

const anadirFila = (db, estado, fila, ahora) => {
  if (!fila[ID]) return;
  estado.sentencias ??= sentenciasPara(db, fila);
  const accion = decidir(estado.sentencias.buscar.get(fila[ID]), fila);
  estado.cuentas[CUENTA_DE[accion]]++;
  if (accion === 'insert' || accion === 'update') escribirFila(estado.sentencias, fila, accion, ahora().toISOString());
};

const quitarFila = (db, estado, id) => {
  if (!id) return;
  db.prepare('DELETE FROM audit_events WHERE incident = ?').run(id);
  db.prepare('DELETE FROM worklog_entries WHERE incident = ?').run(id);
  estado.quitadas += db.prepare(`DELETE FROM incidents WHERE ${ID} = ?`).run(id).changes;
};

const guardarFila = (db, estado, fila, ahora) => {
  if (!estado.leidas++) comprobarColumnas(fila);
  if (fila.ASSIGNEDGROUP.trim() === GRUPO) anadirFila(db, estado, fila, ahora);
  else quitarFila(db, estado, fila.INCIDENTNUMBER);
};

export const crearTransaccion = (db, ahora) => {
  db.exec('BEGIN');
  const estado = { cuentas: { inserted: 0, updated: 0, unchanged: 0, kept: 0 }, sentencias: null, leidas: 0, quitadas: 0 };
  return {
    guardar: (fila) => guardarFila(db, estado, fila, ahora),
    get leidas() { return estado.leidas; },
    get quitadas() { return estado.quitadas; },
    confirmar: () => { db.exec('COMMIT'); return estado.cuentas; },
    deshacer: () => db.exec('ROLLBACK'),
  };
};

export const enTransaccion = (db, tarea) => {
  db.exec('BEGIN');
  try {
    tarea();
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};

export const borrarLote = (db, ids) => {
  const marcas = ids.map(() => '?').join(', ');
  enTransaccion(db, () => {
    db.prepare(`DELETE FROM audit_events WHERE incident IN (${marcas})`).run(...ids);
    db.prepare(`DELETE FROM worklog_entries WHERE incident IN (${marcas})`).run(...ids);
    db.prepare(`DELETE FROM incidents WHERE ${ID} IN (${marcas})`).run(...ids);
  });
};

export const ceder = () => new Promise((listo) => setImmediate(listo));

export const vaciosANada = (fila) => Object.fromEntries(Object.entries(fila).map(([columna, valor]) => [columna, valor || '']));
