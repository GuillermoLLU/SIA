import { contar } from '../compartido/contar.js';
import { crearDecir, textoDe } from './ayudantes.js';
import { MAX_MENSAJE, NO_ENVIADO } from './constantes.js';

export const crearDecirAlChat = (dependencias) => {
  const decir = crearDecir(dependencias);
  return (chat, { text }) => {
    const texto = textoDe(text);
    if (texto.length > MAX_MENSAJE) contar(chat, NO_ENVIADO);
    else if (texto) decir(chat, texto);
  };
};
