import { COLUMNAS } from './constantes.js';

export const borradorDeResolver = (db, usuario, issue, categorias) => {
  const fila = db.prepare(`SELECT at, ${COLUMNAS.join(', ')} FROM resolve_drafts WHERE user_id = ? AND issue_id = ?`).get(usuario, issue);
  if (!fila) return null;
  const imagenes = db.prepare('SELECT n, name, type, length(data) AS size FROM resolve_draft_images WHERE user_id = ? AND issue_id = ? ORDER BY n').all(usuario, issue);
  return { ...fila, category: categorias.some((categoria) => categoria.id === fila.category) ? fila.category : '', unanalyzed: fila.unanalyzed || '', lang: fila.lang || 'es', step: fila.step || 1, images: imagenes.map((imagen) => ({ ...imagen })) };
};
