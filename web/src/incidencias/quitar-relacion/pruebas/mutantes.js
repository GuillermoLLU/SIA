const B = ['./bridge.test.js'];
const R = ['./reglas.test.js'];
const F = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'deLaIssue(issue)', cambia: 'deLaIssue(null)', pruebas: B },
  { fichero: F, busca: "method: 'DELETE'", cambia: "method: 'POST'", pruebas: B },
  { fichero: F, busca: '{ child: hija }', cambia: '{ child: null }', pruebas: B },
  { fichero: '../ayudantes-reglas.js', busca: 'con ${hija}?', cambia: 'con ?', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'faltaQuitarEnRemedy(respuesta.remedy)', cambia: "''", pruebas: R },
];
