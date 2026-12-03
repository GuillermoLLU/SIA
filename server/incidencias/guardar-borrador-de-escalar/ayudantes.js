export const guardarEscalar = (db, usuario, issue, campos) => {
  const at = new Date().toISOString();
  db.prepare('INSERT OR REPLACE INTO escalate_drafts (user_id, issue_id, at, fields) VALUES (?, ?, ?, ?)').run(usuario, issue, at, JSON.stringify(campos));
  return at;
};
