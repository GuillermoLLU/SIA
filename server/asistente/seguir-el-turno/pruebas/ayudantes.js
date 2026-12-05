import { chatFalso, eventoDeCopilot } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearSeguirElTurno } from '../seguir-el-turno.js';

export const conTurno = (estado) => {
  const chat = chatFalso(estado);
  const acabados = [];
  const seguir = crearSeguirElTurno((suyo, fin) => acabados.push([suyo === chat, fin]));
  return { chat, acabados, llega: (type, data, resto) => seguir(chat, eventoDeCopilot(type, data, resto)) };
};
