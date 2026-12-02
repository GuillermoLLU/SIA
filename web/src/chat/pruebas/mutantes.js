export const MUTANTES = [
  { fichero: '../takes-orders.js', busca: 'Boolean(s?.view) && ', cambia: '', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: 's?.view', cambia: 's.view', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: ' && !s.dead', cambia: '', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: '!s.dead', cambia: 's.dead', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: ' && isOpen(s.ws)', cambia: '', pruebas: ['./takes-orders.test.js'] },
];
