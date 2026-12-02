import { sendOn } from '../chat/protocol.js';
import { SIN_CONEXION } from './constantes-chat.js';

export const enviar = (ws, m, dialogs) => {
  const enviado = sendOn(ws, m);
  if (!enviado) dialogs.alert(...SIN_CONEXION);
  return enviado;
};
