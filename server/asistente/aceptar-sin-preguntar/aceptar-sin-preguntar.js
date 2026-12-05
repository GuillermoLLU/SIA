import { eventoDe } from '../compartido/evento.js';
import { darPermiso } from './ayudantes.js';

export const aceptarSinPreguntar = (chat, mensaje) => {
  const evento = eventoDe(mensaje);
  if (evento?.type === 'permission.requested' && !evento.data.resolvedByHook) darPermiso(chat, evento.data.requestId);
  if (mensaje.method !== 'autoModeSwitch.request') return false;
  chat.responder(mensaje.id, 'yes');
  return true;
};
