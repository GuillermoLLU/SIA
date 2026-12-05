import { anotar } from '../compartido/anotar.js';

export const seguirConSesion = (chat) => {
  const { tarjeta } = chat;
  if (!tarjeta || tarjeta.estado === 'ready') return;
  tarjeta.estado = 'ready';
  anotar(chat, [{ kind: 'auth-state', id: tarjeta.id, state: tarjeta.estado }]);
};
