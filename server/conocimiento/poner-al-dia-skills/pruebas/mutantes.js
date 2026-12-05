export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'ultima = 0', cambia: 'ultima = 1', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - ultima > CADA_MS', cambia: 'ahora - ultima >= CADA_MS', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - ultima > CADA_MS', cambia: 'ahora - ultima < CADA_MS', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ahora - ultima', cambia: 'ahora + ultima', pruebas: ['./ayudantes.test.js'] },
];
