import { ANA } from '../../compartido/pruebas/constantes.js';

export const conDosImagenes = (db) => {
  db.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES (?, 'INC1', 'ayer')").run(ANA.id);
  db.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, data) VALUES (?, 'INC1', 1, 'a', CAST('x' AS BLOB)), (?, 'INC1', 2, 'b', CAST('y' AS BLOB))").run(ANA.id, ANA.id);
  return db;
};
