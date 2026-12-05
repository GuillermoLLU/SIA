const guionDe = (texto) => {
  try {
    return JSON.parse(texto);
  } catch {
    return [];
  }
};

const eventoDe = (sessionId, [type, data], indice) => ({ method: 'session.event', params: { sessionId, event: { id: `e${indice}`, type, timestamp: new Date().toISOString(), data } } });

const peticionDe = (sessionId, { id, method, params }) => ({ id, method, params: { sessionId, ...params } });

const mensajesDe = ({ sessionId, prompt }) => guionDe(prompt).map((paso, indice) => (Array.isArray(paso) ? eventoDe(sessionId, paso, indice) : peticionDe(sessionId, paso)));

export const hacerGuion = ({ method, params }, escribir) => {
  const mensajes = {
    'session.send': () => mensajesDe(params),
    'session.abort': () => [eventoDe(params.sessionId, ['session.idle', {}], 'parado')],
  }[method]?.() ?? [];
  for (const mensaje of mensajes) escribir(JSON.stringify({ jsonrpc: '2.0', ...mensaje }));
};
