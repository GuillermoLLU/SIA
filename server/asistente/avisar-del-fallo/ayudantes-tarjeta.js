import { anotar } from '../compartido/anotar.js';
import { detalleDe } from './ayudantes.js';

export const pedirSesion = (chat, texto) => {
  const tarjeta = { id: `auth-${Date.now()}-${chat.piezas.length}`, estado: 'needed' };
  chat.tarjeta = tarjeta;
  anotar(chat, [{ kind: 'auth', id: tarjeta.id, detail: detalleDe(texto), retry: chat.dicho, ts: null }]);
  return tarjeta;
};

export const decirQueSiHay = (chat, tarjeta) => {
  if (chat.tarjeta !== tarjeta || tarjeta.estado !== 'needed') return;
  tarjeta.estado = 'logged';
  anotar(chat, [{ kind: 'auth-state', id: tarjeta.id, state: tarjeta.estado }]);
};
