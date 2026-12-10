import { OTRA_SESION, SIN_ATENDER } from './constantes.js';

export const repartir = (chat, mensaje, atienden) => {
  const { id, method, params } = mensaje;
  const pide = id !== undefined;
  const esDeOtra = params.sessionId !== undefined && params.sessionId !== chat.sessionId;
  if (esDeOtra && pide) chat.negar(id, OTRA_SESION);
  if (esDeOtra) return;
  const atendido = atienden.map((atiende) => atiende(chat, mensaje)).includes(true);
  if (pide && !atendido) chat.negar(id, `SIA no atiende ${method}`, SIN_ATENDER);
};
