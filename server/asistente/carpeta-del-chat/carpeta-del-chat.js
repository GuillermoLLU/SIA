import path from 'node:path';
import { preparar } from './ayudantes-disco.js';
import { INSTRUCCIONES, MODOS } from './constantes.js';

export const crearCarpetaDelChat = ({ rinconDe, skillsDe, plantillas, renombrar }) => (modo, base) => {
  const carpeta = path.join(rinconDe(base), MODOS, modo);
  try {
    preparar({ carpeta, plantilla: path.join(plantillas, modo, INSTRUCCIONES), skills: skillsDe(base), renombrar });
  } catch ({ code }) {
    console.error(`[sia] no se pudo preparar la carpeta del chat: ${code}`);
  }
  return carpeta;
};
