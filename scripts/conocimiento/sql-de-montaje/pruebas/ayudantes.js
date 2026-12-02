import { spawnSync } from 'node:child_process';
import { ORDEN } from './constantes.js';

export const conFicha = (content) => ({ id: 'mala', ficheros: [{ path: 'SKILL.md', content }] });

export const lanzar = (...argumentos) => spawnSync(process.execPath, [ORDEN, ...argumentos], { encoding: 'utf8' });
