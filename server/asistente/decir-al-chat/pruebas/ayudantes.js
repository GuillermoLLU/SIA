import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearDecirAlChat } from '../decir-al-chat.js';

export const conChat = (estado, esOrden = false) => {
  const pasos = [];
  const chat = chatFalso(estado);
  const decir = crearDecirAlChat({
    cambiarModelo: () => esOrden,
    parar: () => pasos.push('parar'),
    enviar: (_, texto) => pasos.push(['enviar', texto]),
    enviarLoPendiente: (suyo) => pasos.push(['pendiente', suyo.pendiente]),
  });
  return { chat, pasos, decir: (text) => decir(chat, { text }) };
};
