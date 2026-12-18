import { fotoCon, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

export const conBorrador = (db) => {
  db.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at, note, what, how, prevent, category, unanalyzed, suggested, why, lang, step) VALUES (?, 'INC1', 'ayer', 'n', 'w', 'h', 'p', 'NO ANALIZADA', 'sin-trazas', 'BBDD', 'Cae el DB2.', 'en', 3)").run(ANA.id);
  db.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, type, data) VALUES (?, 'INC1', 1, 'a.png', 'image/png', CAST('png' AS BLOB))").run(ANA.id);
  db.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at, note) VALUES ('otra', 'INC1', 'hoy', 'ajeno')").run();
  return db;
};

export const piezasDeAna = (t, borradores) => ({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores });
