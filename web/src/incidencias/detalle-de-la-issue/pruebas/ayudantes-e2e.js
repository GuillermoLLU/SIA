import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { CERRADA, FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conFotoYResuelta = (casa) => {
  conFoto(casa);
  const db = new DatabaseSync(path.join(casa, 'workspace', 'issues', 'borradores.sqlite'));
  db.exec('CREATE TABLE resolved_categories (issue_id TEXT NOT NULL PRIMARY KEY, category TEXT NOT NULL, user_id TEXT NOT NULL, at TEXT NOT NULL)');
  db.prepare("INSERT INTO resolved_categories (issue_id, category, user_id, at) VALUES ('INC1', ?, 'u-lola', '2026-10-28T11:00:00.000Z')").run(CERRADA);
  db.close();
  return {};
};
