export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '.filter(Boolean)', cambia: '', pruebas: ['./claves.test.js'] },
  { fichero: '../ayudantes.js', busca: '===', cambia: '!==', pruebas: ['./claves.test.js'] },
  { fichero: '../ayudantes.js', busca: '?.', cambia: '.', pruebas: ['./claves.test.js'] },
  { fichero: '../ayudantes.js', busca: '...', cambia: '', pruebas: ['./claves.test.js'] },
  { fichero: '../ayudantes.js', busca: 'issue.vendorTicket', cambia: 'null', pruebas: ['./claves.test.js'] },
  { fichero: '../ayudantes.js', busca: 'Boolean', cambia: 'null', pruebas: ['./claves.test.js'] },
];
