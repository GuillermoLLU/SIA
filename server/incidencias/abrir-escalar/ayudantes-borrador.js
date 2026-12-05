export const borradorDeEscalar = (db, usuario, issue) => {
  const fila = db.prepare('SELECT at, fields FROM escalate_drafts WHERE user_id = ? AND issue_id = ?').get(usuario, issue);
  return fila ? { at: fila.at, ...JSON.parse(fila.fields) } : null;
};
