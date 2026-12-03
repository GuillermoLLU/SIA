import { ANA } from '../../compartido/pruebas/constantes.js';

export const conImagen = (db) => {
  db.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, type, data) VALUES (?, 'INC1', 2, 'a.png', 'image/png', CAST('png' AS BLOB))").run(ANA.id);
  db.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, type, data) VALUES ('otra', 'INC2', 2, 'b.png', 'image/png', CAST('png' AS BLOB))").run();
  return db;
};
