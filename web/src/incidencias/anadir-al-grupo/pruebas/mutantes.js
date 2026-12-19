const R = ['./reglas.test.js'];
const B = ['./bridge.test.js'];
const F = '../ayudantes-reglas.js';
const P = '../ayudantes-bridge.js';

export const MUTANTES = [
  { fichero: F, busca: 'if (n === actual)', cambia: 'if (n !== actual)', pruebas: R },
  { fichero: F, busca: 'n === 1 ||', cambia: 'n === 2 ||', pruebas: R },
  { fichero: F, busca: 'n === 1 ||', cambia: '', pruebas: R },
  { fichero: F, busca: '(guardado && n < actual)', cambia: '(n < actual)', pruebas: R },
  { fichero: F, busca: '(guardado && n < actual)', cambia: '(guardado)', pruebas: R },
  { fichero: F, busca: 'n <= visto ?', cambia: 'n < visto ?', pruebas: R },
  { fichero: F, busca: "return 'hecho';", cambia: "return 'abierto';", pruebas: R },
  { fichero: F, busca: 'added.length === 1 ?', cambia: 'added.length !== 1 ?', pruebas: R },
  { fichero: F, busca: 'Añadidas ${added.length} incidencias', cambia: 'Añadidas  incidencias', pruebas: R },
  { fichero: F, busca: 'en la mesa de ${holder}', cambia: 'en la mesa de ', pruebas: R },
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas !== 1', pruebas: R },
  { fichero: F, busca: 'cuantas === 1', cambia: 'cuantas <= 1', pruebas: R },
  { fichero: P, busca: 'body: { children: hijas }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: 'body: { parents: padres }', cambia: 'body: {}', pruebas: B },
  { fichero: P, busca: '/recurrence/add`', cambia: '/recurrence`', pruebas: B },
];
