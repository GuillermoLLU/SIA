const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 's.cola !== null &&', cambia: '', pruebas: R },
  { fichero: F, busca: 's.cola !== null &&', cambia: 's.cola === null &&', pruebas: R },
  { fichero: F, busca: '&& id === s.actual', cambia: '&& id !== s.actual', pruebas: R },
  { fichero: F, busca: '&& id === s.actual', cambia: '|| id === s.actual', pruebas: R },
];
