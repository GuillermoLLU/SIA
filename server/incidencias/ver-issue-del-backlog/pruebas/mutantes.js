export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '===', cambia: '!==', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: ' : null;', cambia: ' : undefined;', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'null', cambia: 'undefined', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: ' ? ', cambia: ' && false ? ', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: ' ? ', cambia: ' || true ? ', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'cogida.user_id', cambia: 'null', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'cogida.user_name', cambia: 'null', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: 'cogida.claimed_at', cambia: 'null', pruebas: ['./ayudantes.test.js'] },
];
