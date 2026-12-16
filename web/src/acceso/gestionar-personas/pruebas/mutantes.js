const R = ['./reglas-vinculo.test.js'];
const F = '../ayudantes-reglas-vinculo.js';

export const MUTANTES = [
  { fichero: F, busca: '/[^\\p{L}\\p{N}]+/u', cambia: '/\\s+/u', pruebas: R },
  { fichero: F, busca: 'palabra.length > 1', cambia: 'palabra.length > 0', pruebas: R },
  { fichero: F, busca: '.length >= 2', cambia: '.length >= 1', pruebas: R },
  { fichero: F, busca: 'if (!taken)', cambia: 'if (taken)', pruebas: R },
  { fichero: F, busca: 'if (!matches)', cambia: 'if (matches)', pruebas: R },
  { fichero: F, busca: 'matches > 1', cambia: 'matches > 2', pruebas: R },
  { fichero: F, busca: "return { tono: 'ok', texto: `Vinculado con las issues de Remedy de ${name}.` };", cambia: "return { tono: 'ok', texto: '' };", pruebas: R },
];
