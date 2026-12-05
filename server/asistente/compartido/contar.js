import { soltarTexto } from './soltar-texto.js';

export const contar = (chat, mensaje) => {
  soltarTexto(chat);
  chat.mandar(mensaje);
};
