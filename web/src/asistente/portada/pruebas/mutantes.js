export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: '===', cambia: '!==', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '\' && !', cambia: '\' || !', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'shiftKey && !', cambia: 'shiftKey || !', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' > ', cambia: ' >= ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' > ', cambia: ' < ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '0', cambia: '1', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-vista.js', busca: 'esc(saludoA(nombre))', cambia: 'saludoA(nombre)', pruebas: ['./vista.test.js'] },
];
