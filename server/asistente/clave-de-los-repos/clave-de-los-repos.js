import { entornoDeCopilot } from './ayudantes.js';
import { escribirGuion } from './ayudantes-disco.js';

export const crearClaveDeLosRepos = ({ carpeta, isWin }) => {
  const guion = isWin ? null : escribirGuion(carpeta);
  return (entorno) => entornoDeCopilot(entorno, guion);
};
