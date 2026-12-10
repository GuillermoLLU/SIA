import { candidatas } from './ayudantes.js';
import { esFichero } from './ayudantes-disco.js';

export const crearEncontrarCopilot = ({ isWin, env }) => () => candidatas({ isWin, env }).find(esFichero) ?? null;
