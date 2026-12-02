import { chatFalso, eventoDeCopilot } from '../../compartido/pruebas/ayudantes-chat.js';
import { preguntarALaPersona } from '../preguntar-a-la-persona.js';

export const conPreguntas = () => {
  const chat = chatFalso();
  return {
    chat,
    pide: (method, params, id = 70) => preguntarALaPersona(chat, { id, method, params }),
    avisa: (data, type = 'user_input.requested') => preguntarALaPersona(chat, eventoDeCopilot(type, data)),
  };
};
