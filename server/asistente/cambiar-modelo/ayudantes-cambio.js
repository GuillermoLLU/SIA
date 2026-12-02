import { contar } from '../compartido/contar.js';
import { motivoDe } from '../compartido/motivo.js';
import { modeloDe } from './ayudantes.js';
import { OTRO_ESFUERZO, OTRO_MODELO, SIN_CAMBIO } from './constantes.js';

const rechazar = (chat, message) => contar(chat, { type: 'notice', title: SIN_CAMBIO, message });

const pedir = (chat, metodo, datos) => chat.pedir(metodo, { sessionId: chat.sessionId, ...datos }).catch((error) => console.warn(`[sia] Copilot no ha hecho ${metodo}: ${motivoDe(error)}`));

export const cambiarAlModelo = (chat, id) => {
  const modelo = modeloDe(chat, id);
  if (!modelo) {
    rechazar(chat, OTRO_MODELO);
    return;
  }
  const esfuerzo = modelo.efforts.includes(chat.esfuerzo) ? chat.esfuerzo : null;
  Object.assign(chat, { modelo: id, via: null, esfuerzo });
  pedir(chat, 'session.model.switchTo', { modelId: id, ...(modelo.provider && { providerId: modelo.provider.id }), ...(esfuerzo && { reasoningEffort: esfuerzo }) });
  chat.alCambiar({ model: id, effort: esfuerzo, modelVia: null });
};

export const cambiarElEsfuerzo = (chat, esfuerzo) => {
  if (!modeloDe(chat, chat.modelo)?.efforts.includes(esfuerzo)) {
    rechazar(chat, OTRO_ESFUERZO);
    return;
  }
  chat.esfuerzo = esfuerzo;
  pedir(chat, 'session.model.setReasoningEffort', { reasoningEffort: esfuerzo });
  chat.alCambiar({ effort: esfuerzo });
};
