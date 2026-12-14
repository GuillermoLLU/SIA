const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: '(TERCERO[issue.reason] ?', cambia: '(!TERCERO[issue.reason] ?', pruebas: R },
  { fichero: F, busca: '`a ${TERCERO[issue.reason]}`', cambia: "'a '", pruebas: R },
  { fichero: F, busca: ": 'al tercero'", cambia: ": ''", pruebas: R },
  { fichero: F, busca: '(/\\S/.test(texto) ?', cambia: '(/\\s/.test(texto) ?', pruebas: R },
  { fichero: F, busca: "? '' : FALTA_LO_QUE_SE_RECLAMA", cambia: "? 'x' : FALTA_LO_QUE_SE_RECLAMA", pruebas: R },
  { fichero: F, busca: '${aQuienSeReclama(issue)} de', cambia: 'de', pruebas: R },
  { fichero: F, busca: 'de ${issue.id}:', cambia: 'de :', pruebas: R },
];
