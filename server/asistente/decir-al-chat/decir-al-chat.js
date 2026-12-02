import { crearDejarPendiente, preguntaAbierta, responder } from './ayudantes.js';

export const crearDecirAlChat = ({ cambiarModelo, parar, enviar, enviarLoPendiente }) => {
  const dejarPendiente = crearDejarPendiente({ parar, enviarLoPendiente });
  return (chat, texto) => {
    if (cambiarModelo(chat, texto)) return;
    if (chat.pendiente) {
      chat.pendiente += `\n${texto}`;
      return;
    }
    const pregunta = preguntaAbierta(chat);
    if (pregunta) responder(chat, pregunta, texto);
    else if (chat.preguntas.size) dejarPendiente(chat, texto);
    else enviar(chat, texto);
  };
};
