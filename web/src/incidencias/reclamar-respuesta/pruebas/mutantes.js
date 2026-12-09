export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: '? `a ${TERCEROS[issue.reason]}` : ', cambia: '? undefined : ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'TERCEROS[issue.reason] ? ', cambia: 'TERCEROS[issue.reason] && false ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'TERCEROS[issue.reason] ? ', cambia: 'TERCEROS[issue.reason] || true ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'aQuienSeReclama(issue)}:', cambia: 'aQuienSeReclama(null)}:', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'aQuienSeReclama(issue)} anotada', cambia: 'aQuienSeReclama(null)} anotada', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'hecho.warning || ', cambia: '', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: "hecho.jira === 'commented' ?", cambia: 'false ?', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'message: mensaje', cambia: "message: ''", pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-vista.js', busca: 'esc(id)', cambia: 'id', pruebas: ['./vista.test.js'] },
  { fichero: '../ayudantes-vista.js', busca: '${esc(MENSAJE_DE_SERIE)}', cambia: '', pruebas: ['./vista.test.js'] },
];
