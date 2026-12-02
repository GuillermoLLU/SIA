const vectorizar = { fichero: '../vectorizar.js', pruebas: ['./vectorizar.test.js'] };

export const MUTANTES = [
  { ...vectorizar, busca: 'modelo ??= cargar()', cambia: 'modelo = cargar()' },
  { ...vectorizar, busca: 'let modelo = null', cambia: 'let modelo = cargar()' },
  { ...vectorizar, busca: '      modelo = null;\n', cambia: '' },
  { ...vectorizar, busca: '${prefijo}: ${texto}', cambia: '${texto}' },
  { ...vectorizar, busca: ', OPCIONES)', cambia: ')' },
  { ...vectorizar, busca: '[...data]', cambia: 'data' },
];
