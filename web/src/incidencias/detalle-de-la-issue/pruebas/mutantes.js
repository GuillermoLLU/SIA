const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'ESTADO[estado]', pruebas: R },
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'estado', pruebas: R },
];
