const R = ['./reglas.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: '(sandbox?.on\n', cambia: '(false\n', pruebas: R },
  { fichero: F, busca: ' (usuario ${sandbox.remedy.user})', cambia: '', pruebas: R },
  { fichero: F, busca: 'sandbox?.on', cambia: 'sandbox.on', pruebas: R },
];
