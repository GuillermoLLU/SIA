import { motivoDe } from '../compartido/motivo.js';
import { descartar } from './ayudantes.js';

export const pararChat = async (chat) => {
  for (const pregunta of chat.preguntas.values()) descartar(chat, pregunta);
  try {
    await chat.pedir('session.abort', { sessionId: chat.sessionId });
  } catch (error) {
    console.warn(`[sia] Copilot no ha parado: ${motivoDe(error)}`);
  }
};
