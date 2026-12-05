import { conectar, matar, repasar } from './ayudantes-socket.js';

export const seguirLosChats = ({ direccion, alSaber, alBloquear }) => {
  const s = { direccion, alSaber, alBloquear, socket: null, repasadoEn: 0 };
  window.addEventListener('online', () => repasar(s));
  window.addEventListener('focus', () => repasar(s));
  document.addEventListener('visibilitychange', () => repasar(s));
  conectar(s);
  return { matar: (sessionId) => matar(s, sessionId) };
};
