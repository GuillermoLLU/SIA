import { FUENTE_M1, HOJA, MODULO, MODULO_CON_HOJA, PAQUETE, URL_M1 } from './constantes.js';
import { crearGanchos } from '../ganchos.js';

export const proyectoConMutantes = (unitaria, mutantes) => ({ ficheros: { 'package.json': PAQUETE, 'f/doble.js': MODULO, 'f/pruebas/doble.test.js': unitaria, 'f/pruebas/mutantes.js': mutantes } });

export const proyectoConHoja = (unitaria, mutantes) => ({ ficheros: { 'package.json': PAQUETE, 'f/doble.js': MODULO_CON_HOJA, 'f/doble.css': HOJA, 'f/pruebas/doble.test.js': unitaria, 'f/pruebas/mutantes.js': mutantes } });

export const ganchosConM1 = () => crearGanchos(new Map([['m1', { url: URL_M1, fuente: FUENTE_M1 }]]));

export const siguienteResuelve = (url) => () => ({ url, format: 'module' });
