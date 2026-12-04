const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';
const C = '../constantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'Math.min(100,', cambia: 'Math.min(99,', pruebas: R },
  { fichero: F, busca: 'Math.min(100, resueltas / OBJETIVO.max * 100)', cambia: 'resueltas / OBJETIVO.max * 100', pruebas: R },
  { fichero: F, busca: 'resueltas / OBJETIVO.max * 100', cambia: 'resueltas / OBJETIVO.min * 100', pruebas: R },
  { fichero: F, busca: 'resueltas / OBJETIVO.max * 100', cambia: 'resueltas / OBJETIVO.max', pruebas: R },
  { fichero: C, busca: 'OBJETIVO.min / OBJETIVO.max * 100', cambia: 'OBJETIVO.max / OBJETIVO.min * 100', pruebas: R },
  { fichero: C, busca: 'OBJETIVO.min / OBJETIVO.max * 100', cambia: 'OBJETIVO.min / OBJETIVO.max', pruebas: R },
];
