export const categoriaDeCierre = (db, issue) => {
  const fila = db.prepare('SELECT category, at FROM resolved_categories WHERE issue_id = ?').get(issue);
  return fila ? { ...fila } : null;
};
