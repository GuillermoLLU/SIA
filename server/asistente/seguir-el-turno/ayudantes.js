import { DE_COPILOT, SIN_MOTIVO } from './constantes.js';

export const deSubagente = ({ type, agentId, data }) => DE_COPILOT.test(type) && (agentId || data.parentToolCallId);

export const empezar = (chat) => {
  chat.enTurno = true;
};

export const contestarCon = (chat, { modelDisplayName, model }) => {
  const via = modelDisplayName || model;
  if (!via || via === chat.via) return;
  chat.via = via;
  chat.alCambiar({ modelVia: via });
};

export const cambiarA = (chat, { newModel, reasoningEffort }) => {
  if (!newModel) return;
  const esOtro = newModel !== chat.modelo;
  chat.modelo = newModel;
  if (reasoningEffort !== undefined && reasoningEffort !== null) chat.esfuerzo = reasoningEffort || null;
  if (esOtro) chat.alCambiar({ model: newModel });
};

export const crearFallar = (acabarTurno) => (chat, { message }) => {
  Object.assign(chat, { enTurno: false, fallido: true });
  acabarTurno(chat, { error: true, text: String(message || SIN_MOTIVO) });
};

export const crearTerminar = (acabarTurno) => (chat) => {
  const { fallido } = chat;
  Object.assign(chat, { enTurno: false, fallido: false });
  if (!fallido) acabarTurno(chat, { error: false, text: '' });
};
