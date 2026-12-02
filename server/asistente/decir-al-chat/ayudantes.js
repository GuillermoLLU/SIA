import { anotar } from '../compartido/anotar.js';
import { quitarPregunta } from '../compartido/quitar-pregunta.js';
import { PLAZO_MS } from './constantes.js';

export const textoDe = (escrito) => (typeof escrito === 'string' ? escrito.trim() : '');

const preguntaAbierta = (chat) => [...chat.preguntas.values()].find(({ freeform, plan }) => freeform && !plan);

const responder = (chat, { requestId, rpcId }, texto) => {
  chat.responder(rpcId, { answer: texto, wasFreeform: true });
  anotar(chat, [{ kind: 'user', id: `ans-${requestId}`, text: texto, ts: new Date().toISOString() }]);
  quitarPregunta(chat, requestId);
  chat.ocupado = true;
};

const crearDejarPendiente = ({ parar, enviarLoPendiente }) => (chat, texto) => {
  chat.pendiente = texto;
  chat.plazo = setTimeout(enviarLoPendiente, PLAZO_MS, chat);
  parar(chat);
};

export const crearDecir = ({ cambiarModelo, parar, enviar, enviarLoPendiente }) => {
  const dejarPendiente = crearDejarPendiente({ parar, enviarLoPendiente });
  return (chat, texto) => {
    if (cambiarModelo(chat, texto)) return;
    if (chat.pendiente) {
      chat.pendiente += `\n${texto}`;
      return;
    }
    const pregunta = preguntaAbierta(chat);
    if (pregunta) responder(chat, pregunta, texto);
    else if (chat.preguntas.size) dejarPendiente(chat, texto);
    else enviar(chat, texto);
  };
};
