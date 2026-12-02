export const vectorizar = async (prefijo, texto) => `[${prefijo} ${texto}]`;

export const sinModelo = async () => {
  throw new Error('sin red');
};

export const tareaQueApunta = (pasos, nombre) => async () => {
  pasos.push(`${nombre} empieza`);
  await Promise.resolve();
  pasos.push(`${nombre} acaba`);
  return nombre;
};

export const conIguales = (entradas) => ({
  contexts: [{ id: 70, project_id: 7 }, { id: 80, project_id: 8 }],
  context_entries: entradas.map(({ id, context_id: contexto = 70, content }) => ({ id, context_id: contexto, content })),
  context_chunks: entradas.map(({ id, content, indice = 0 }) => ({ id: id + 1, entry_id: id, chunk_index: indice, chunk_text: content.slice(0, 500) })),
});
