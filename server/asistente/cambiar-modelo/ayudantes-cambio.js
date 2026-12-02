import { motivoDe } from '../compartido/motivo.js';
import { modeloDe } from './ayudantes.js';

const pedir = (chat, metodo, datos) => chat.pedir(metodo, { sessionId: chat.sessionId, ...datos }).catch((error) => console.warn(`[sia] Copilot no ha hecho ${metodo}: ${motivoDe(error)}`));

export const cambiarAlModelo = (chat, id) => {
  const modelo = modeloDe(chat, id);
  if (!modelo) return;
  const esfuerzo = modelo.efforts.includes(chat.esfuerzo) ? chat.esfuerzo : null;
  Object.assign(chat, { modelo: id, via: null, esfuerzo });
  pedir(chat, 'session.model.switchTo', { modelId: id, ...(modelo.provider && { providerId: modelo.provider.id }), ...(esfuerzo && { reasoningEffort: esfuerzo }) });
  chat.alCambiar({ model: id, effort: esfuerzo, modelVia: null });
};

export const cambiarElEsfuerzo = (chat, esfuerzo) => {
  if (!modeloDe(chat, chat.modelo)?.efforts.includes(esfuerzo)) return;
  chat.esfuerzo = esfuerzo;
  pedir(chat, 'session.model.setReasoningEffort', { reasoningEffort: esfuerzo });
  chat.alCambiar({ effort: esfuerzo });
};
