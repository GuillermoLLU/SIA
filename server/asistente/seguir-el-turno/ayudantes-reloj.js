import { soltarTexto } from '../compartido/soltar-texto.js';
import { ENTRE_AVISOS_MS, TANDA_MS } from './constantes.js';

export const escribir = (chat, { deltaContent }) => {
  chat.texto += deltaContent ?? '';
  chat.tanda ??= setTimeout(soltarTexto, TANDA_MS, chat);
};

export const pensar = (chat) => {
  const ahora = Date.now();
  if (ahora - chat.pensadoEn < ENTRE_AVISOS_MS) return;
  chat.pensadoEn = ahora;
  chat.mandar({ type: 'thinking' });
};
