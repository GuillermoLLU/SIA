export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: '? `a ${TERCEROS[issue.reason]}` : ', cambia: '? undefined : ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' ? ', cambia: ' && false ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' ? ', cambia: ' || true ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'aQuienSeReclama(issue)}:', cambia: 'aQuienSeReclama(null)}:', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'aQuienSeReclama(issue)} ', cambia: 'aQuienSeReclama(null)} ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-vista.js', busca: 'esc(id)', cambia: 'id', pruebas: ['./vista.test.js'] },
  { fichero: '../ayudantes-bridge.js', busca: 'id)', cambia: 'null)', pruebas: ['./bridge.test.js'] },
  { fichero: '../ayudantes-bridge.js', busca: '{ body', cambia: '{ body: null', pruebas: ['./bridge.test.js'] },
];
