export const MUTANTES = [
  { fichero: '../en-fila.js', busca: 'previo ? previo.cerrado', cambia: 'false ? previo.cerrado', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: '.then(() => tapar(previo.reposado))', cambia: '', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: 'tapar(previo.reposado)', cambia: 'tapar(previo.cerrado)', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: 'cerrado.then(reposar)', cambia: 'cerrado', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: '    ultimo = este;\n', cambia: '', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: 'if (ultimo === este) ultimo = null;', cambia: 'ultimo = null;', pruebas: ['./en-fila.test.js'] },
  { fichero: '../en-fila.js', busca: 'if (ultimo === este) ultimo = null;', cambia: '', pruebas: ['./en-fila.test.js'] },
  { fichero: '../sin-repetir.js', busca: 'accion(...datos)', cambia: 'accion()', pruebas: ['../sin-repetir.test.js'] },
  { fichero: '../sin-repetir.js', busca: 'enCurso ??= accion', cambia: 'enCurso = accion', pruebas: ['../sin-repetir.test.js'] },
  { fichero: '../sin-repetir.js', busca: '{ enCurso = null; }', cambia: '{}', pruebas: ['../sin-repetir.test.js'] },
];
