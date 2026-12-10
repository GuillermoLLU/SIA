import { MAX_PIEZAS } from './constantes.js';
import { contar } from './contar.js';

export const anotar = (chat, piezas) => {
  if (!piezas.length) return;
  chat.piezas.push(...piezas);
  chat.piezas.splice(0, chat.piezas.length - MAX_PIEZAS);
  contar(chat, { type: 'transcript', items: piezas });
};
