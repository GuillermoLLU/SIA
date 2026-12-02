import { SIN_CONEXION } from './constantes.js';
import { sendOn } from './protocol.js';

export const enviar = (ws, m, dialogs) => {
  const enviado = sendOn(ws, m);
  if (!enviado) dialogs.alert(...SIN_CONEXION);
  return enviado;
};
