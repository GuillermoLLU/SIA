import { quitarPregunta } from '../compartido/quitar-pregunta.js';
import { elegir, decidirPlan } from './ayudantes-contestar.js';

export const contestarAlChat = (chat, respuesta) => {
  const { requestId } = respuesta;
  const pregunta = chat.preguntas.get(requestId);
  if (!pregunta) return;
  (pregunta.plan ? decidirPlan : elegir)(chat, pregunta, respuesta);
  quitarPregunta(chat, requestId);
};
