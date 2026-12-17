const B = ['./bridge.test.js'];
const R = ['./reglas.test.js'];
const F = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'deLaIssue(issue)', cambia: 'deLaIssue(null)', pruebas: B },
  { fichero: F, busca: "method: 'DELETE'", cambia: "method: 'POST'", pruebas: B },
  { fichero: F, busca: '{ background: antecedente }', cambia: '{ background: null }', pruebas: B },
  { fichero: '../ayudantes-reglas.js', busca: 'antecedente ${antecedente}?', cambia: 'antecedente ?', pruebas: R },
];
