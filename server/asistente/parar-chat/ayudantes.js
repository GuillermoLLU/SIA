import { anotar } from '../compartido/anotar.js';
import { quitarPregunta } from '../compartido/quitar-pregunta.js';
import { DESCARTADA, LA_HA_DESCARTADO, RECHAZADO } from './constantes.js';

export const descartar = (chat, { plan, rpcId, requestId, toolUseId }) => {
  if (plan) chat.responder(rpcId, { approved: false });
  else chat.negar(rpcId, LA_HA_DESCARTADO);
  anotar(chat, [{ kind: 'result', id: toolUseId, text: plan ? RECHAZADO : DESCARTADA, error: false }]);
  quitarPregunta(chat, requestId);
};
