import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { contestarAlChat } from '../contestar-al-chat.js';

export const contestar = (pregunta, respuesta) => {
  const chat = chatFalso({ preguntas: new Map([['r1', { requestId: 'r1', rpcId: 70, toolUseId: 't1', ...pregunta }]]) });
  contestarAlChat(chat, { requestId: 'r1', ...respuesta });
  return chat;
};
