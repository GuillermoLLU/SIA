const A = ['./ayudantes.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '[familia.parent.id, ...familia', cambia: '[...familia', pruebas: A },
  { fichero: '../ayudantes.js', busca: '.map((hija) => hija.id)]', cambia: '.slice(0, 0)]', pruebas: A },
  { fichero: '../ayudantes.js', busca: ': [id])', cambia: ': [])', pruebas: A },
];
