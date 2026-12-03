const R = ['./reglas.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimStart()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimEnd()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: '{ body: ', cambia: '{ text: ', pruebas: R },
];
