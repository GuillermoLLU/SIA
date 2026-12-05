import { PROTOCOLO } from './constantes.js';

export const otroProtocolo = (saludo) => {
  const protocolo = Number(saludo?.protocolVersion ?? PROTOCOLO);
  return protocolo === PROTOCOLO ? null : protocolo;
};
