const R = ['./reglas.test.js'];
const N = ['./nombre.test.js'];
const F = '../ayudantes.js';
const FN = '../ayudantes-nombre.js';

export const MUTANTES = [
  { fichero: F, busca: "typeof nombre === 'string' &&", cambia: '', pruebas: R },
  { fichero: F, busca: '[...nombre.trim()].length >= 1', cambia: '[...nombre.trim()].length >= 0', pruebas: R },
  { fichero: F, busca: '[...nombre.trim()].length <= MAX_NOMBRE', cambia: '[...nombre.trim()].length < MAX_NOMBRE', pruebas: R },
  { fichero: F, busca: '[...nombre.trim()].length <= MAX_NOMBRE', cambia: 'nombre.trim().length <= MAX_NOMBRE', pruebas: R },
  { fichero: F, busca: '.filter((asignado) => mismoNombre(asignado, nombre))', cambia: '', pruebas: R },
  { fichero: F, busca: 'name: asignados.size === 1 ?', cambia: 'name: asignados.size >= 1 ?', pruebas: R },
  { fichero: F, busca: '[...asignados][0] : null', cambia: 'null : null', pruebas: R },
  { fichero: F, busca: 'matches: asignados.size,', cambia: 'matches: 1,', pruebas: R },
  { fichero: FN, busca: "(texto || '')", cambia: '(texto)', pruebas: N },
  { fichero: FN, busca: ".normalize('NFD')", cambia: '', pruebas: N },
  { fichero: FN, busca: '.toUpperCase()', cambia: '', pruebas: N },
  { fichero: FN, busca: '/[^A-Z0-9]+/', cambia: '/\\s+/', pruebas: N },
  { fichero: FN, busca: 'palabra.length > 1', cambia: 'palabra.length > 0', pruebas: N },
  { fichero: FN, busca: 'mias.length >= 2 &&', cambia: 'mias.length >= 1 &&', pruebas: N },
  { fichero: FN, busca: 'mias.every(', cambia: 'mias.some(', pruebas: N },
];
