import { ORDEN } from './constantes.js';

export const ordenDe = (texto) => {
  const hallada = texto.trim().match(ORDEN);
  return hallada && { que: hallada[1], cual: hallada[2] };
};

export const modeloDe = (chat, id) => chat.modelos.find((modelo) => modelo.id === id);
