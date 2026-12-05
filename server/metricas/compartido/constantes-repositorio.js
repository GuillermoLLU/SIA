export const ID = 'INCIDENTNUMBER';
export const ACTUALIZADA = 'LASTUPDATE_BBDD';
export const INDEXADAS = ['REPORTEDDATE', 'LASTRESOLUTIONDATE', 'ASSIGNEDGROUP'];
export const CAMPOS_NUEVOS_DE_JIRA = [['moves', 'INTEGER'], ['team', 'TEXT'], ['hops', 'TEXT']];
export const LOTE_DE_BORRADO = 2000;
export const SELLO = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/;
export const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS incidents (${ID} TEXT PRIMARY KEY, ${ACTUALIZADA} TEXT);
  CREATE TABLE IF NOT EXISTS audit_events (incident TEXT NOT NULL, seq INTEGER NOT NULL, at TEXT, who TEXT, field TEXT, old_value TEXT, new_value TEXT, PRIMARY KEY (incident, seq));
  CREATE INDEX IF NOT EXISTS audit_at ON audit_events (at);
  CREATE INDEX IF NOT EXISTS audit_field_at ON audit_events (field, at);
  CREATE TABLE IF NOT EXISTS worklog_entries (incident TEXT NOT NULL, seq INTEGER NOT NULL, at TEXT, who TEXT, text TEXT, PRIMARY KEY (incident, seq));
  CREATE INDEX IF NOT EXISTS worklog_at ON worklog_entries (at);
  CREATE TABLE IF NOT EXISTS jira_tickets (key TEXT PRIMARY KEY, created TEXT, resolved TEXT, status TEXT, found INTEGER NOT NULL, fetched TEXT, moves INTEGER, team TEXT, hops TEXT);
  PRAGMA user_version = 1;`;
export const GUARDAR_TICKET = `INSERT INTO jira_tickets (key, created, resolved, status, found, fetched, moves, team, hops) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (key) DO UPDATE SET created = excluded.created, resolved = excluded.resolved, status = excluded.status, found = excluded.found,
      fetched = excluded.fetched, moves = COALESCE(excluded.moves, jira_tickets.moves), team = COALESCE(excluded.team, jira_tickets.team), hops = COALESCE(excluded.hops, jira_tickets.hops)`;
export const CUENTA_DE = { insert: 'inserted', update: 'updated', keep: 'kept', same: 'unchanged' };
