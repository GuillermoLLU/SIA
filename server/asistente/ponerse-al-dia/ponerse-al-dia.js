import { mandar } from '../compartido/mandar.js';

export const ponerseAlDia = ({ ws, chat, meta: { model, effort, modelVia, models } }) => {
  mandar(ws, { type: 'transcript', reset: true, items: chat.piezas });
  for (const pregunta of chat.preguntas.values()) mandar(ws, pregunta);
  mandar(ws, { type: 'meta', model, effort, modelVia, models });
};
