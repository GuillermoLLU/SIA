import { anotar } from '../compartido/anotar.js';
import { decisionDe, elegida } from './ayudantes.js';
import { APROBADO, RECHAZADO } from './constantes.js';

export const decidirPlan = (chat, plan, { allow }) => {
  const aprobado = allow === true;
  chat.responder(plan.rpcId, decisionDe(plan, aprobado));
  anotar(chat, [{ kind: 'result', id: plan.toolUseId, text: aprobado ? APROBADO : RECHAZADO, error: false }]);
};

export const elegir = (chat, pregunta, { answers }) => chat.responder(pregunta.rpcId, { answer: elegida(pregunta, answers), wasFreeform: false });
