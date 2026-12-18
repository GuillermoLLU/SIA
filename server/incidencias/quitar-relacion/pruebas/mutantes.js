const R = ['./reglas.test.js'];
const F = '../reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'enlace.hija === hija &&', cambia: 'true &&', pruebas: R },
  { fichero: F, busca: 'enlace.padre === id || enlace.hija === id', cambia: 'enlace.padre === id', pruebas: R },
  { fichero: F, busca: 'enlace.padre === id || enlace.hija === id', cambia: 'enlace.hija === id', pruebas: R },
  { fichero: F, busca: '?? null', cambia: '', pruebas: R },
  { fichero: F, busca: '  [hija, `', cambia: '  [padre, `', pruebas: R },
  { fichero: F, busca: '  [padre, `', cambia: '  [hija, `', pruebas: R },
];
