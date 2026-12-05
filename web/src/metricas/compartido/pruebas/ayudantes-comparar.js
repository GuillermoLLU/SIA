import { tablaDeComparar } from '../ayudantes-comparar.js';
import { MODELO_A_B } from './constantes-comparar.js';

export const marcado = (dato, x, clase = 'mt-better') => [...tablaDeComparar(MODELO_A_B, '', [dato], [{ label: 'r', x }]).matchAll(/<td class="mt-num[^"]*"/g)].map((m) => m[0].includes(clase)).indexOf(true);

export const dosLados = (a, b, n = 20) => [{ v: a, n }, { v: b, n }];

export const fila = (label, a, b) => ({ label, x: [{ v: a, n: 50 }, { v: b, n: 50 }] });

export const separaciones = (html) => [...html.matchAll(/<td class="mt-num (mt-[gm]sep)/g)].map((m) => m[1]);
