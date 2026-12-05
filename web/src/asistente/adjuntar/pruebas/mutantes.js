export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: ' + ', cambia: ' - ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '1', cambia: '2', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '1', cambia: '0', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '(nombre);', cambia: '(null);', pruebas: ['./reglas.test.js'] },
];
