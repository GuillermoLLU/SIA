const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: "!== 'resolved'", cambia: "=== 'resolved'", pruebas: R },
  { fichero: F, busca: 'i.jira?.state', cambia: 'i.jira.state', pruebas: R },
  { fichero: F, busca: '[e.id, e.jira]', cambia: '[e.id, e]', pruebas: R },
  { fichero: F, busca: 'jira.has(i.id) ?', cambia: 'true ?', pruebas: R },
  { fichero: F, busca: 'jira: jira.get(i.id)', cambia: 'jira: null', pruebas: R },
  { fichero: F, busca: 'sinResolver(conSuJira(mias, escalados))', cambia: 'conSuJira(mias, escalados)', pruebas: R },
  { fichero: F, busca: 'sinResolver(conSuJira(mias, escalados))', cambia: 'sinResolver(mias)', pruebas: R },
];
