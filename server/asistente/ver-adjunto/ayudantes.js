import path from 'node:path';
import { BINARIO, TIPOS } from './constantes.js';

export const tipoDe = (nombre) => TIPOS.get(path.extname(nombre)) ?? BINARIO;
