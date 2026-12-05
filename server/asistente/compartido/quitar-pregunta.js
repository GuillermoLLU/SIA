import { contar } from './contar.js';

export const quitarPregunta = (chat, requestId) => {
  chat.preguntas.delete(requestId);
  contar(chat, { type: 'ask-off', requestId });
};
