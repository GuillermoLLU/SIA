const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: "split('|')", cambia: "split(',')", pruebas: R },
  { fichero: F, busca: 'x.trim()', cambia: 'x', pruebas: R },
];
