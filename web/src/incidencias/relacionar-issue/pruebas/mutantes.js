const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: '!/\\S/.test(texto)', cambia: '/\\S/.test(texto)', pruebas: R },
  { fichero: F, busca: '!/\\S/.test(texto)', cambia: '!/\\s/.test(texto)', pruebas: R },
  { fichero: F, busca: 'texto.trim()', cambia: 'texto', pruebas: R },
  { fichero: F, busca: 'texto.trim()', cambia: 'texto.trimStart()', pruebas: R },
  { fichero: F, busca: 'texto.trim()', cambia: 'texto.trimEnd()', pruebas: R },
  { fichero: F, busca: '{ with: ', cambia: '{ codigo: ', pruebas: R },
  { fichero: '../ayudantes-bridge.js', busca: 'deLaIssue(issue)', cambia: 'deLaIssue(null)', pruebas: ['./bridge.test.js'] },
  { fichero: '../ayudantes-bridge.js', busca: "method: 'POST'", cambia: "method: 'PUT'", pruebas: ['./bridge.test.js'] },
];
