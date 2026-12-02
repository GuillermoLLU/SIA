export const MUTANTES = [
  { fichero: '../ayudantes-pin.js', busca: 'actual === null', cambia: 'true', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'actual === null', cambia: 'false', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: '!valor.trim()', cambia: 'valor.trim()', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: '!valor.trim()', cambia: '!valor', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'if (faltan.length)', cambia: 'if (faltan.length > 1)', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'if (faltan.length)', cambia: 'if (true)', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'nuevo.length !== largo', cambia: 'nuevo.length < largo', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'nuevo.length !== largo', cambia: 'nuevo.length > largo', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: ' || /\\D/.test(nuevo)', cambia: '', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'nuevo === repetido', cambia: 'true', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'nuevo === repetido', cambia: 'false', pruebas: ['./ayudantes-pin.test.js'] },
];
