export const MUTANTES = [
  { fichero: '../ayudantes-chat.js', busca: 'if (!enviado) ', cambia: '', pruebas: ['./ayudantes-chat.test.js'] },
  { fichero: '../ayudantes-chat.js', busca: 'if (!enviado) ', cambia: 'if (enviado) ', pruebas: ['./ayudantes-chat.test.js'] },
  { fichero: '../ayudantes-chat.js', busca: 'return enviado;', cambia: 'return !enviado;', pruebas: ['./ayudantes-chat.test.js'] },
  { fichero: '../ayudantes-chat.js', busca: 'sendOn(ws, m)', cambia: 'sendOn(ws, null)', pruebas: ['./ayudantes-chat.test.js'] },
  { fichero: '../ayudantes-chat.js', busca: '...SIN_CONEXION', cambia: 'SIN_CONEXION', pruebas: ['./ayudantes-chat.test.js'] },
];
