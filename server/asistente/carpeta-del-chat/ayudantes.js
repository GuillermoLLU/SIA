import path from 'node:path';
import { BARRAS_FINALES, PREFIJO_LARGO } from './constantes.js';

const normal = (ruta) => path.resolve(ruta.replace(PREFIJO_LARGO, '')).replace(BARRAS_FINALES, '').toLowerCase();

export const mismaRuta = (una, otra) => normal(una) === normal(otra);
