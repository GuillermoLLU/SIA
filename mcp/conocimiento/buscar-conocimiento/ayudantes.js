export const mejores = (trozos, cuantos) => trozos
  .toSorted((uno, otro) => otro.similarity - uno.similarity)
  .slice(0, cuantos)
  .map(({ context_name: contexto, similarity: similitud, chunk_text: texto }) => ({ contexto, similitud: Number(similitud.toFixed(3)), texto }));
