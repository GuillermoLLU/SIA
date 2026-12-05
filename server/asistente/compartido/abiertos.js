import { listaDe } from './ayudantes-abiertos.js';
import { mandar } from './mandar.js';

export const crearAbiertos = (clientes) => {
  const chats = new Map();
  const lista = () => listaDe(chats);
  return {
    chats,
    lista,
    contarLista: () => {
      const mensaje = { type: 'sessions', sessions: lista() };
      for (const cliente of clientes()) mandar(cliente, mensaje);
    },
  };
};
