export const olvidarBorrador = (db, usuario, issue) => {
  db.prepare('DELETE FROM resolve_drafts WHERE user_id = ? AND issue_id = ?').run(usuario, issue);
  db.prepare('DELETE FROM resolve_draft_images WHERE user_id = ? AND issue_id = ?').run(usuario, issue);
};
