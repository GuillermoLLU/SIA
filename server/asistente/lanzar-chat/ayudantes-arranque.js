import { mandar } from '../compartido/mandar.js';
import { porQueNo } from './ayudantes.js';

export const crearAlEstarListo = ({ abiertos, enviar, ponerseAlDia, registrar }) => (abierto, chat, primero) => {
  abierto.chat = chat;
  Object.assign(abierto.meta, { starting: false, model: chat.modelo, effort: chat.esfuerzo, modelVia: chat.via, models: chat.modelos });
  registrar(`[sia] chat abierto (id ${abierto.id}, conocimiento ${abierto.meta.knowledge}, pid ${chat.pid})`);
  if (primero) enviar(chat, primero.texto, primero.visible);
  mandar(abierto.ws, { type: 'started', sessionId: abierto.id });
  if (abierto.ws) ponerseAlDia(abierto);
  abiertos.contarLista();
  return chat;
};

export const crearAlNoArrancar = (abiertos) => (abierto, error) => {
  if (abierto.corte.signal.aborted) return mandar(abierto.ws, { type: 'gone' });
  abiertos.chats.delete(abierto.id);
  abiertos.contarLista();
  return mandar(abierto.ws, porQueNo(error));
};
