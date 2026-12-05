import { crearAbiertos } from '../abiertos.js';

export const socketFalso = (readyState = 1) => {
  const ws = { OPEN: 1, readyState, mandado: [], cierres: [] };
  ws.send = (texto) => ws.mandado.push(JSON.parse(texto));
  ws.close = (...motivo) => ws.cierres.push(motivo);
  return ws;
};

export const conexionFalsa = (estado = {}) => ({ ws: socketFalso(), req: { url: '/?a=token' }, abierto: null, empezando: false, ...estado });

export const abiertosFalsos = (...chats) => {
  const cliente = socketFalso();
  const abiertos = crearAbiertos(() => [cliente]);
  for (const abierto of chats) abiertos.chats.set(abierto.id, abierto);
  return { abiertos, listas: () => cliente.mandado.map(({ sessions }) => sessions.map(({ id }) => id)) };
};

export const abiertoFalso = (estado = {}) => ({ id: 's1', chat: null, listo: Promise.resolve(null), corte: new AbortController(), ws: null, meta: { knowledge: 'auto' }, ...estado });
