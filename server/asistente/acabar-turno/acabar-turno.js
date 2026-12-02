import { contar } from '../compartido/contar.js';

export const crearAcabarTurno = ({ avisarDelFallo, enviarLoPendiente }) => (chat, { error, text }) => {
  chat.ocupado = false;
  chat.preguntas.clear();
  contar(chat, { type: 'turn', error, text });
  if (error) avisarDelFallo(chat, text);
  enviarLoPendiente(chat);
};
