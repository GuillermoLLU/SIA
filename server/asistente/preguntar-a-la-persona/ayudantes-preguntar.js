import { anotar } from '../compartido/anotar.js';
import { contar } from '../compartido/contar.js';
import { avisoDe, avisoDelPlan, filaDe, filaDelPlan } from './ayudantes.js';

const proponer = (chat, aviso) => {
  chat.preguntas.set(aviso.requestId, aviso);
  contar(chat, aviso);
};

const preguntar = (chat, requestId, { peticion, evento }) => {
  const { id: rpcId, params: datos } = peticion;
  const toolUseId = evento.toolCallId || `ask-${requestId}`;
  if (!evento.toolCallId) anotar(chat, filaDe(toolUseId, datos));
  proponer(chat, avisoDe({ requestId, toolUseId, rpcId, datos }));
};

export const unir = (chat, requestId, parte) => {
  const partes = { ...chat.aMedias.get(requestId), ...parte };
  chat.aMedias.set(requestId, partes);
  if (!partes.peticion || !partes.evento) return;
  chat.aMedias.delete(requestId);
  preguntar(chat, requestId, partes);
};

export const alPreguntar = (chat, peticion) => {
  const { requestId } = peticion.params;
  unir(chat, requestId || `r${peticion.id}`, { peticion, ...(!requestId && { evento: {} }) });
};

export const proponerPlan = (chat, { id: rpcId, params: datos }) => {
  const toolUseId = `plan-${rpcId}`;
  anotar(chat, [filaDelPlan(toolUseId, datos)]);
  proponer(chat, avisoDelPlan({ toolUseId, rpcId, datos }));
};
