import { contar } from '../compartido/contar.js';
import { ordenDe } from './ayudantes.js';
import { cambiarAlModelo, cambiarElEsfuerzo } from './ayudantes-cambio.js';

export const cambiarModelo = (chat, texto) => {
  const orden = ordenDe(texto);
  if (!orden) return false;
  (orden.que === 'model' ? cambiarAlModelo : cambiarElEsfuerzo)(chat, orden.cual);
  if (!chat.ocupado) contar(chat, { type: 'turn', error: false, text: '' });
  return true;
};
