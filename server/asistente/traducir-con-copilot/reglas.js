import { INSTRUCCION, SIN_TRADUCCION } from './constantes.js';

export const encargoDe = (texto) => `${INSTRUCCION}\n<<<\n${texto}\n>>>`;

export const datosDeLaSesion = (sessionId, carpeta) => ({ sessionId, clientName: 'sia', workingDirectory: carpeta, streaming: false, requestPermission: true, requestUserInput: false });

export const traduccionDe = (dicho) => {
  const traduccion = dicho.trim();
  if (!traduccion) throw new Error(SIN_TRADUCCION);
  return traduccion;
};
