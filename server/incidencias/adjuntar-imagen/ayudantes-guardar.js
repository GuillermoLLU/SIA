import { conEstado } from '../../shared/con-estado.js';
import { DEMASIADAS, MAX_IMAGENES } from './constantes.js';

export const anadirImagen = (db, usuario, issue, imagen) => {
  const { total, siguiente } = db.prepare('SELECT COUNT(*) AS total, COALESCE(MAX(n), 0) + 1 AS siguiente FROM resolve_draft_images WHERE user_id = ? AND issue_id = ?').get(usuario, issue);
  if (total >= MAX_IMAGENES) throw conEstado(400, DEMASIADAS);
  const at = new Date().toISOString();
  db.prepare('INSERT OR IGNORE INTO resolve_drafts (user_id, issue_id, at) VALUES (?, ?, ?)').run(usuario, issue, at);
  db.prepare('INSERT INTO resolve_draft_images (user_id, issue_id, n, name, type, data) VALUES (?, ?, ?, ?, ?, ?)').run(usuario, issue, siguiente, imagen.name, imagen.type, imagen.data);
  db.prepare('UPDATE resolve_drafts SET at = ? WHERE user_id = ? AND issue_id = ?').run(at, usuario, issue);
  return { at, n: siguiente };
};
