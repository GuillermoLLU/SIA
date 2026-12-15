import { TABLA_DE_CIERRES } from './constantes.js';

export const categoriaDeCierre = (db, issue) => {
  db.exec(TABLA_DE_CIERRES);
  const fila = db.prepare('SELECT category, at FROM resolved_categories WHERE issue_id = ?').get(issue);
  return fila ? { ...fila } : null;
};
