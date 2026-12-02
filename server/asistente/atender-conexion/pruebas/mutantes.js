const leer = { fichero: '../ayudantes.js', pruebas: ['./leer.test.js'] };
const destino = { fichero: '../ayudantes.js', pruebas: ['./destino.test.js'] };

export const MUTANTES = [
  { ...leer, busca: 'Object(JSON.parse(trozo.toString()))', cambia: 'JSON.parse(trozo.toString())' },
  { ...leer, busca: 'return {};', cambia: "return { type: 'kill' };" },
  { ...leer, busca: 'return {};', cambia: 'return null;' },
  { ...destino, busca: "  if (delSocket.has(type)) return 'socket';\n", cambia: '' },
  { ...destino, busca: 'abierto && ', cambia: '' },
  { ...destino, busca: 'delChat.has(type) ? ', cambia: 'true ? ' },
  { ...destino, busca: ': null', cambia: ': undefined' },
];
