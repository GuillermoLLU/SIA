import { anotar } from '../compartido/anotar.js';
import { quitarPregunta } from '../compartido/quitar-pregunta.js';
import { PLAZO_MS } from './constantes.js';

export const preguntaAbierta = (chat) => [...chat.preguntas.values()].find(({ freeform, plan }) => freeform && !plan);

export const responder = (chat, { requestId, rpcId }, texto) => {
  chat.responder(rpcId, { answer: texto, wasFreeform: true });
  anotar(chat, [{ kind: 'user', id: `ans-${requestId}`, text: texto, ts: new Date().toISOString() }]);
  quitarPregunta(chat, requestId);
  chat.ocupado = true;
};

export const crearDejarPendiente = ({ parar, enviarLoPendiente }) => (chat, texto) => {
  chat.pendiente = texto;
  chat.plazo = setTimeout(enviarLoPendiente, PLAZO_MS, chat);
  parar(chat);
};
