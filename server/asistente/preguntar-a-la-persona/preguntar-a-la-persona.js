import { eventoDe } from '../compartido/evento.js';
import { alPreguntar, proponerPlan, unir } from './ayudantes-preguntar.js';

export const preguntarALaPersona = (chat, mensaje) => {
  const evento = eventoDe(mensaje);
  if (evento?.type === 'user_input.requested') unir(chat, evento.data.requestId, { evento: evento.data });
  if (mensaje.method === 'userInput.request') alPreguntar(chat, mensaje);
  if (mensaje.method === 'exitPlanMode.request') proponerPlan(chat, mensaje);
  return ['userInput.request', 'exitPlanMode.request'].includes(mensaje.method);
};
