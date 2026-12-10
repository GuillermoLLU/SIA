import { adjuntoDe, sinRutas } from './ayudantes.js';

export const mensajeDe = ({ sessionId, enTurno }, texto, visible, imagenes) => {
  const mostrado = visible || (imagenes.length > 0 && texto);
  return {
    sessionId,
    prompt: sinRutas(texto, imagenes),
    mode: enTurno ? 'immediate' : 'enqueue',
    ...(mostrado && { displayPrompt: mostrado }),
    ...(imagenes.length > 0 && { attachments: imagenes.map(adjuntoDe) }),
  };
};
