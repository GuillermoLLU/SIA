export const MUTANTES = [
  { fichero: '../ayudantes-pin.js', busca: '!valor.trim()', cambia: 'valor.trim()', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: '!valor.trim()', cambia: '!valor', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'if (faltan.length)', cambia: 'if (faltan.length > 1)', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'if (faltan.length)', cambia: 'if (true)', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'pin.length !== largo', cambia: 'pin.length < largo', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'pin.length !== largo', cambia: 'pin.length > largo', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: ' || /\\D/.test(pin)', cambia: '', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'pin === repetido', cambia: 'true', pruebas: ['./ayudantes-pin.test.js'] },
  { fichero: '../ayudantes-pin.js', busca: 'pin === repetido', cambia: 'false', pruebas: ['./ayudantes-pin.test.js'] },
];
