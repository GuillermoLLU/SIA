import { PLAZO_MS } from './constantes.js';

export const crearDejarPendiente = ({ parar, enviarLoPendiente }) => (chat, texto) => {
  chat.pendiente = texto;
  chat.plazo = setTimeout(enviarLoPendiente, PLAZO_MS, chat);
  parar(chat);
};
