export const imagenDelBorrador = (db, usuario, issue, numero) => {
  const fila = db.prepare('SELECT name, type, data FROM resolve_draft_images WHERE user_id = ? AND issue_id = ? AND n = ?').get(usuario, issue, numero);
  return fila ? { name: fila.name, type: fila.type, data: Buffer.from(fila.data).toString('base64') } : null;
};
