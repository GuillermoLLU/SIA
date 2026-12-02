const decir = { fichero: '../decir-al-chat.js', pruebas: ['./decir-al-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./decir-al-chat.test.js'] };

export const MUTANTES = [
  { ...decir, busca: '    if (cambiarModelo(chat, texto)) return;\n', cambia: '' },
  { ...decir, busca: 'if (chat.pendiente) {', cambia: 'if (false) {' },
  { ...decir, busca: 'chat.pendiente += `\\n${texto}`', cambia: 'chat.pendiente = texto' },
  { ...decir, busca: 'if (pregunta) responder(chat, pregunta, texto);\n    else if', cambia: 'if' },
  { ...decir, busca: 'else if (chat.preguntas.size) dejarPendiente(chat, texto);\n    ', cambia: '' },
  { ...ayudantes, busca: 'freeform && !plan', cambia: 'freeform' },
  { ...ayudantes, busca: 'freeform && !plan', cambia: '!plan' },
  { ...ayudantes, busca: '.find(', cambia: '.findLast(' },
  { ...ayudantes, busca: 'wasFreeform: true', cambia: 'wasFreeform: false' },
  { ...ayudantes, busca: '  quitarPregunta(chat, requestId);\n', cambia: '' },
  { ...ayudantes, busca: '  chat.ocupado = true;\n', cambia: '' },
  { ...ayudantes, busca: '  chat.pendiente = texto;\n', cambia: '' },
  { ...ayudantes, busca: '  parar(chat);\n', cambia: '' },
];
