export const quitarImagen = (db, usuario, issue, numero) => {
  const quitada = db.prepare('DELETE FROM resolve_draft_images WHERE user_id = ? AND issue_id = ? AND n = ?').run(usuario, issue, numero).changes;
  if (!quitada) return db.prepare('SELECT at FROM resolve_drafts WHERE user_id = ? AND issue_id = ?').get(usuario, issue)?.at ?? null;
  const at = new Date().toISOString();
  db.prepare('UPDATE resolve_drafts SET at = ? WHERE user_id = ? AND issue_id = ?').run(at, usuario, issue);
  return at;
};
