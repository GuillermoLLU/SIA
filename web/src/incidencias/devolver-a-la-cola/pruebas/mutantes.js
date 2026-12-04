const R = ['./bridge.test.js'];
const F = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'deLaIssue(id)', cambia: 'deLaIssue(null)', pruebas: R },
  { fichero: F, busca: '/release`', cambia: '/releas`', pruebas: R },
  { fichero: F, busca: "'POST'", cambia: "'PUT'", pruebas: R },
  { fichero: F, busca: 'body: {}', cambia: 'body: undefined', pruebas: R },
];
