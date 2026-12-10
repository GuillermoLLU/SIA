import { motivoDe } from '../compartido/motivo.js';
import { imagenesDe } from './imagenes.js';
import { mensajeDe } from './mensaje.js';

export const crearEnviarACopilot = (acabarTurno) => async (chat, texto, visible) => {
  Object.assign(chat, { ocupado: true, dicho: texto, tarjeta: null });
  try {
    await chat.pedir('session.send', mensajeDe(chat, texto, visible, imagenesDe(texto)));
    chat.enTurno = true;
  } catch (error) {
    acabarTurno(chat, { error: true, text: `Copilot: ${motivoDe(error)}` });
  }
};
