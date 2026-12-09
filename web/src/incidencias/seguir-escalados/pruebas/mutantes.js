const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'Math.max(0, ', cambia: 'Math.max(-1, ', pruebas: R },
  { fichero: F, busca: 'Math.floor(', cambia: 'Math.round(', pruebas: R },
  { fichero: F, busca: '/ 86400000', cambia: '/ 3600000', pruebas: R },
  { fichero: F, busca: "i.modified.replace(' ', 'T')", cambia: 'i.modified', pruebas: R },
  { fichero: F, busca: 'dias >= 7', cambia: 'dias > 7', pruebas: R },
  { fichero: F, busca: 'dias >= 3', cambia: 'dias > 3', pruebas: R },
  { fichero: F, busca: "'late'", cambia: "'slow'", pruebas: R },
  { fichero: F, busca: "'slow' : 'ok'", cambia: "'ok' : 'ok'", pruebas: R },
  { fichero: F, busca: 'dias === 1', cambia: 'dias === 0', pruebas: R },
  { fichero: F, busca: "'día' : 'días'", cambia: "'días' : 'días'", pruebas: R },
  { fichero: F, busca: 'i.jira?.state', cambia: 'i.jira.state', pruebas: R },
  { fichero: F, busca: '[e.id, e.jira]', cambia: '[e.id, e]', pruebas: R },
  { fichero: F, busca: 'jira.has(i.id) ?', cambia: 'true ?', pruebas: R },
  { fichero: F, busca: 'jira: jira.get(i.id)', cambia: 'jira: null', pruebas: R },
  { fichero: F, busca: 'resueltasPrimero(conSuJira(mias, escalados))', cambia: 'conSuJira(mias, escalados)', pruebas: R },
  { fichero: F, busca: 'resueltasPrimero(conSuJira(mias, escalados))', cambia: 'resueltasPrimero(mias)', pruebas: R },
  { fichero: F, busca: "i.jira?.state === 'resolved'", cambia: "i.jira?.state !== 'resolved'", pruebas: R },
  { fichero: F, busca: '...lista.filter((i) => !conElJiraResuelto(i))', cambia: '', pruebas: R },
];
