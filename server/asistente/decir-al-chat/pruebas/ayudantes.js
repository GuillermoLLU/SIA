import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearDecirAlChat } from '../decir-al-chat.js';

export const conChat = (estado, esOrden = false) => {
  const pasos = [];
  const ordenes = [];
  const chat = chatFalso(estado);
  const decir = crearDecirAlChat({
    cambiarModelo: (suyo, texto) => {
      ordenes.push([suyo === chat, texto]);
      return esOrden;
    },
    parar: (suyo) => pasos.push(suyo === chat ? 'parar' : 'parar otro'),
    enviar: (suyo, texto) => pasos.push([suyo === chat ? 'enviar' : 'enviar a otro', texto]),
    enviarLoPendiente: (suyo) => pasos.push(['pendiente', suyo.pendiente]),
  });
  return { chat, pasos, ordenes, decir: (text) => decir(chat, { text }) };
};
