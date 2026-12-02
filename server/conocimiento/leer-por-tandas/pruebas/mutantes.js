export const MUTANTES = [
  { fichero: '../leer-por-tandas.js', busca: 'filas.length + FILAS_POR_TANDA - 1', cambia: 'filas.length + FILAS_POR_TANDA', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: 'range(filas.length, ', cambia: 'range(0, ', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: '    if (tanda.error) return { data: null, error: tanda.error };\n', cambia: '', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: 'tanda.data.length === FILAS_POR_TANDA', cambia: 'tanda.data.length !== FILAS_POR_TANDA', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: 'tanda.data.length === FILAS_POR_TANDA', cambia: 'tanda.data.length > 0', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: 'tanda.data.length === FILAS_POR_TANDA', cambia: 'false', pruebas: ['./leer-por-tandas.test.js'] },
  { fichero: '../leer-por-tandas.js', busca: '...tanda.data', cambia: 'tanda.data', pruebas: ['./leer-por-tandas.test.js'] },
];
