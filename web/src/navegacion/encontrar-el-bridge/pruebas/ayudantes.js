export const redFalsa = (t, respuestas) => t.mock.method(globalThis, 'fetch', async (url) => {
  const puerto = new URL(url).port;
  if (!respuestas[puerto]) throw new Error('sin respuesta');
  return { json: async () => respuestas[puerto] };
});
