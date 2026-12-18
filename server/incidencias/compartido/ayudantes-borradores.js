import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ESQUEMA, PASAR_EL_ADJUNTO } from './constantes-borradores.js';

const conAdjuntoUnico = (db) => db.prepare('PRAGMA table_info(resolve_drafts)').all().some((columna) => columna.name === 'file_data');

const migrar = (db) => {
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (version < 2) db.exec('ALTER TABLE resolve_drafts ADD COLUMN lang TEXT; PRAGMA user_version = 2;');
  if (version < 3) db.exec('ALTER TABLE resolve_drafts ADD COLUMN step INTEGER; PRAGMA user_version = 3;');
  if (version < 4 && conAdjuntoUnico(db)) db.exec(PASAR_EL_ADJUNTO);
  if (version < 5) db.exec('ALTER TABLE resolve_drafts ADD COLUMN category TEXT; PRAGMA user_version = 5;');
  if (version < 6) db.exec('ALTER TABLE resolve_drafts ADD COLUMN unanalyzed TEXT; PRAGMA user_version = 6;');
  if (version < 7) db.exec('ALTER TABLE resolve_drafts ADD COLUMN suggested TEXT; ALTER TABLE resolve_drafts ADD COLUMN why TEXT; PRAGMA user_version = 7;');
};

export const prepararBorradores = (fichero) => {
  fs.mkdirSync(path.dirname(fichero), { recursive: true });
  const db = new DatabaseSync(fichero);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(ESQUEMA);
  migrar(db);
  return db;
};
