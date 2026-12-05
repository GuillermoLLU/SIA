import { cuandoListo } from './ayudantes.js';

export const crearSeguirLosChats = ({ abiertos, seguir }) => () => {
  for (const abierto of abiertos.chats.values()) cuandoListo(abierto, seguir);
};
