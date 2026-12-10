// Piezas de HTML que comparten varias tablas de las Métricas (sin DOM).

// Filas sueltas donde cada { head, note } abre un bloque → [{ head, note, rows }]; las de antes del primero, sin bloque.
export const blocksOf = (rowsDef) => {
  const blocks = [];
  for (const r of rowsDef) {
    if (r.head) blocks.push({ head: r.head, note: r.note, rows: [] });
    else { if (!blocks.length) blocks.push({ rows: [] }); blocks[blocks.length - 1].rows.push(r); }
  }
  return blocks;
};
