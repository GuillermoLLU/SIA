const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: '>= MARGEN;', cambia: '> MARGEN;', pruebas: R },
  { fichero: F, busca: 'ancla.top - SEPARACION - caja.height >=', cambia: 'ancla.top - caja.height >=', pruebas: R },
  { fichero: F, busca: '? ancla.top - SEPARACION - caja.height :', cambia: '? ancla.top - caja.height :', pruebas: R },
  { fichero: F, busca: ': ancla.bottom + SEPARACION;', cambia: ': ancla.bottom;', pruebas: R },
  { fichero: F, busca: 'encima ?', cambia: '!encima ?', pruebas: R },
  { fichero: F, busca: 'ancla.left + ancla.width / 2 - caja.width / 2', cambia: 'ancla.left - caja.width / 2', pruebas: R },
  { fichero: F, busca: 'ancla.left + ancla.width / 2 - caja.width / 2', cambia: 'ancla.left + ancla.width / 2', pruebas: R },
  { fichero: F, busca: 'Math.max(centrada, MARGEN)', cambia: 'centrada', pruebas: R },
  { fichero: F, busca: 'Math.max(ventana.width - caja.width - MARGEN, MARGEN)', cambia: 'ventana.width - caja.width - MARGEN', pruebas: R },
  { fichero: F, busca: 'ventana.width - caja.width - MARGEN,', cambia: 'ventana.width - caja.width,', pruebas: R },
];
