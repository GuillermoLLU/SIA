const decir = { fichero: '../decir-al-chat.js', pruebas: ['./decir-al-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./decir-al-chat.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: '    if (cambiarModelo(chat, texto)) return;\n', cambia: '' },
  { ...ayudantes, busca: 'if (chat.pendiente) {', cambia: 'if (false) {' },
  { ...ayudantes, busca: 'chat.pendiente += `\\n${texto}`', cambia: 'chat.pendiente = texto' },
  { ...ayudantes, busca: 'if (pregunta) responder(chat, pregunta, texto);\n    else if', cambia: 'if' },
  { ...ayudantes, busca: 'else if (chat.preguntas.size) dejarPendiente(chat, texto);\n    ', cambia: '' },
  { ...ayudantes, busca: 'freeform && !plan', cambia: 'freeform' },
  { ...ayudantes, busca: 'freeform && !plan', cambia: '!plan' },
  { ...ayudantes, busca: '.find(', cambia: '.findLast(' },
  { ...ayudantes, busca: 'wasFreeform: true', cambia: 'wasFreeform: false' },
  { ...ayudantes, busca: '  quitarPregunta(chat, requestId);\n', cambia: '' },
  { ...ayudantes, busca: '  chat.ocupado = true;\n', cambia: '' },
  { ...ayudantes, busca: '  chat.pendiente = texto;\n', cambia: '' },
  { ...ayudantes, busca: '  parar(chat);\n', cambia: '' },
  { ...decir, busca: 'texto.length > MAX_MENSAJE', cambia: 'texto.length >= MAX_MENSAJE' },
  { ...decir, busca: 'else if (texto) decir', cambia: 'else decir' },
  { ...ayudantes, busca: "typeof escrito === 'string' ? escrito.trim() : ''", cambia: "String(escrito ?? '').trim()" },
  { ...ayudantes, busca: 'escrito.trim()', cambia: 'escrito' },
];
