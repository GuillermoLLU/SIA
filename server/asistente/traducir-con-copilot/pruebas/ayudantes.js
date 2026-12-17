import { procesoFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearLector, trama } from '../../compartido/tramas.js';

export const eventoDeLaSesion = (type, data) => ({ method: 'session.event', params: { sessionId: 's-1', event: { id: 'e-1', type, data } } });

export const copilotFalso = (contestar) => {
  const proceso = procesoFalso();
  const pedidos = [];
  const llega = (mensaje) => proceso.stdout.emit('data', trama(mensaje));
  const lector = crearLector((mensaje) => {
    pedidos.push(mensaje);
    queueMicrotask(() => contestar(mensaje, llega));
  });
  proceso.stdin.write = (bytes) => {
    proceso.escrito.push(bytes);
    lector(bytes);
  };
  return { proceso, pedidos, llega };
};

export const queTraduce = (dicho, { cuenta = { isAuthenticated: true }, sinConnect = false } = {}) => ({ id, method }, llega) => {
  if (method === 'connect' && sinConnect) return llega({ id, error: { message: 'no' } });
  if (method === 'auth.getStatus') return llega({ id, result: cuenta });
  llega({ id, result: {} });
  if (method !== 'session.send') return undefined;
  llega(eventoDeLaSesion('assistant.message', { content: 'borrador' }));
  llega(eventoDeLaSesion('assistant.message', { content: dicho }));
  return llega(eventoDeLaSesion('session.idle', {}));
};
