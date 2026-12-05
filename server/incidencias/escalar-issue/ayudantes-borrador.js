export const olvidarBorrador = (db, usuario, issue) => db.prepare('DELETE FROM escalate_drafts WHERE user_id = ? AND issue_id = ?').run(usuario, issue);
