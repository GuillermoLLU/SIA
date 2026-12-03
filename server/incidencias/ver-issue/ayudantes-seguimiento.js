export const movimiento = (fila) => ({ at: fila.happened_at, type: fila.action, by: fila.actor_name ?? null, from: fila.from_name ?? null, to: fila.to_name ?? null });

export const nota = (fila) => ({ at: fila.created_at, type: 'note', id: fila.id, kind: fila.kind || 'note', by: fila.author_name ?? null, byId: fila.author_id ?? null, text: fila.body, edited: fila.edited_at ?? null, visibility: fila.visibility || 'internal', tag: fila.tag ?? null });

export const instante = (entrada) => `${entrada.by}|${new Date(entrada.at).getTime()}`;

export const porOrden = (a, b) => {
  if (a.at < b.at) return -1;
  return a.at > b.at ? 1 : 0;
};

export const seguimiento = (movimientos, notas) => {
  const motivos = new Map();
  const sueltas = [];
  for (const entrada of notas.map(nota)) {
    if (entrada.kind === 'transfer' && !motivos.has(instante(entrada))) motivos.set(instante(entrada), entrada);
    else sueltas.push(entrada);
  }
  const conMotivo = movimientos.map(movimiento).map((entrada) => {
    const motivo = entrada.type === 'transferred' ? motivos.get(instante(entrada)) : undefined;
    if (!motivo) return entrada;
    motivos.delete(instante(entrada));
    return { ...entrada, text: motivo.text };
  });
  return [...conMotivo, ...sueltas, ...motivos.values()].sort(porOrden);
};
