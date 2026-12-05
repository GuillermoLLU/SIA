import { COLUMNAS } from './constantes.js';

export const guardarTexto = (db, usuario, issue, campos) => {
  const at = new Date().toISOString();
  db.prepare('INSERT OR IGNORE INTO resolve_drafts (user_id, issue_id, at) VALUES (?, ?, ?)').run(usuario, issue, at);
  db.prepare(`UPDATE resolve_drafts SET at = ?, ${COLUMNAS.map((columna) => `${columna} = ?`).join(', ')} WHERE user_id = ? AND issue_id = ?`).run(at, ...COLUMNAS.map((columna) => campos[columna]), usuario, issue);
  return at;
};
