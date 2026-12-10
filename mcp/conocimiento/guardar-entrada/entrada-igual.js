export const entradaIgual = async (base, contexto, contenido, primerTrozo) => {
  const { data: trozos } = await base.from('context_chunks').select('entry_id').eq('chunk_index', 0).eq('chunk_text', primerTrozo).throwOnError();
  if (!trozos.length) return null;
  const { data: entradas } = await base.from('context_entries').select('id, content').eq('context_id', contexto).in('id', trozos.map(({ entry_id: id }) => id)).throwOnError();
  return entradas.find(({ content }) => content === contenido)?.id ?? null;
};
