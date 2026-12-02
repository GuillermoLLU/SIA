export const MUTANTES = [
  { fichero: '../mutante.js', busca: 'veces !== 1', cambia: 'veces < 1', pruebas: ['./mutante.test.js'] },
  { fichero: '../mutante.js', busca: 'veces !== 1', cambia: 'veces > 1', pruebas: ['./mutante.test.js'] },
  { fichero: '../mutante.js', busca: '() => cambia', cambia: 'cambia', pruebas: ['./mutante.test.js'] },
  { fichero: '../mutante.js', busca: 'total - vivos.length', cambia: 'total + vivos.length', pruebas: ['./mutante.test.js'] },
  { fichero: '../mutante.js', busca: '...vivos.map', cambia: '...[].map', pruebas: ['./mutante.test.js'] },
  { fichero: '../ayudantes-ganchos.js', busca: "url.startsWith('file:') && ", cambia: '', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ayudantes-ganchos.js', busca: " && !url.includes('/node_modules/')", cambia: '', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ganchos.js', busca: 'contexto.parentURL ? marcaDe(contexto.parentURL) : null', cambia: 'marcaDe(contexto.parentURL)', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ganchos.js', busca: 'if (marca === null) return siguiente(especificador, contexto);', cambia: '', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ganchos.js', busca: "especificador === 'node:test'", cambia: 'false', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ganchos.js', busca: 'mutante && url', cambia: 'url', pruebas: ['./ganchos.test.js'] },
  { fichero: '../ganchos.js', busca: ' && url === conMarca(mutante.url, marcaDe(url))', cambia: '', pruebas: ['./ganchos.test.js'] },
];
