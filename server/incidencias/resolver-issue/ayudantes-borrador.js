import { TABLA_DE_CIERRES } from './constantes.js';

export const olvidarBorrador = (db, usuario, issue) => {
  db.prepare('DELETE FROM resolve_drafts WHERE user_id = ? AND issue_id = ?').run(usuario, issue);
  db.prepare('DELETE FROM resolve_draft_images WHERE user_id = ? AND issue_id = ?').run(usuario, issue);
};

export const apuntarLaCategoria = (db, usuario, issue, categoria) => {
  db.exec(TABLA_DE_CIERRES);
  db.prepare('INSERT OR REPLACE INTO resolved_categories (issue_id, category, user_id, at) VALUES (?, ?, ?, ?)').run(issue, categoria, usuario, new Date().toISOString());
};
