import { GUARDAR_TICKET, ID, LOTE_DE_BORRADO } from './constantes-repositorio.js';
import { abrirBase, borrarLote, ceder, columnasDe, crearTransaccion, enTransaccion, vaciosANada } from './ayudantes-repositorio.js';

export const crearRepositorio = ({ DatabaseSync, fichero, fs, ahora = () => new Date() }) => {
  const db = abrirBase({ DatabaseSync, fichero, fs });
  const tiene = (...columnas) => columnas.every((columna) => columnasDe(db, 'incidents').includes(columna));

  function* incidencias() {
    for (const fila of db.prepare(`SELECT * FROM incidents ORDER BY ${ID}`).iterate()) yield vaciosANada(fila);
  }

  const cuantas = () => db.prepare('SELECT COUNT(*) AS n FROM incidents').get().n;

  const cuantasDelInforme = (grupo) => (tiene('ASSIGNEDGROUP', 'TAGS')
    ? db.prepare("SELECT COUNT(*) AS n FROM incidents WHERE TRIM(ASSIGNEDGROUP) = ? AND (TAGS IS NULL OR TAGS NOT LIKE '%AUTOTEC%')").get(grupo).n
    : 0);

  const primerAno = (grupo) => {
    const fila = tiene('REPORTEDDATE', 'ASSIGNEDGROUP') ? db.prepare("SELECT MIN(REPORTEDDATE) AS d FROM incidents WHERE TRIM(ASSIGNEDGROUP) = ? AND REPORTEDDATE GLOB '[0-9][0-9][0-9][0-9]-*'").get(grupo) : null;
    return fila?.d ? Number(fila.d.slice(0, 4)) : null;
  };

  const extremos = () => {
    if (!tiene('REPORTEDDATE', 'LASTMODIFIEDDATE')) return { first: null, last: null };
    const fecha = (columna) => `CASE WHEN ${columna} GLOB '[0-9][0-9][0-9][0-9]-*' THEN ${columna} END`;
    const fila = db.prepare(`SELECT MIN(${fecha('REPORTEDDATE')}) AS first, MAX(${fecha('LASTMODIFIEDDATE')}) AS last FROM incidents`).get();
    return { first: fila.first || null, last: fila.last || null };
  };

  const ticketsDeJira = () => new Map(db.prepare('SELECT * FROM jira_tickets').all().map((ticket) => [ticket.key, ticket]));

  const guardarJira = ({ found, missing }) => {
    const sello = ahora().toISOString(), poner = db.prepare(GUARDAR_TICKET);
    enTransaccion(db, () => {
      found.forEach((t) => poner.run(t.key, t.created, t.resolved, t.status, 1, sello, t.moves ?? null, t.team ?? null, t.hops ? JSON.stringify(t.hops) : null));
      missing.forEach((clave) => poner.run(clave, '', '', '', 0, sello, null, null, null));
    });
  };

  const ultimaDeJira = () => db.prepare('SELECT MAX(fetched) AS at FROM jira_tickets').get().at || null;

  const borrarTodo = async (alBorrar) => {
    const total = cuantas(), siguientes = db.prepare(`SELECT ${ID} AS id FROM incidents ORDER BY ${ID} LIMIT ?`);
    for (let hechas = 0, ids = siguientes.all(LOTE_DE_BORRADO).map((fila) => fila.id); ids.length; ids = siguientes.all(LOTE_DE_BORRADO).map((fila) => fila.id)) {
      borrarLote(db, ids);
      hechas += ids.length;
      alBorrar(hechas, total);
      await ceder();
    }
    db.exec('DELETE FROM jira_tickets');
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  };

  return { empezar: () => crearTransaccion(db, ahora), incidencias, cuantas, cuantasDelInforme, primerAno, extremos, ticketsDeJira, guardarJira, ultimaDeJira, borrarTodo, cerrar: () => db.close() };
};
