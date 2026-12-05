const parar = { fichero: '../parar-chat.js', pruebas: ['./parar-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./parar-chat.test.js'] };

export const MUTANTES = [
  { ...parar, busca: 'for (const pregunta of chat.preguntas.values()) descartar(chat, pregunta);', cambia: '' },
  { ...ayudantes, busca: 'if (plan) chat.responder(rpcId, { approved: false });\n  else ', cambia: '' },
  { ...ayudantes, busca: 'plan ? RECHAZADO : DESCARTADA', cambia: 'DESCARTADA' },
  { ...ayudantes, busca: 'approved: false', cambia: 'approved: true' },
  { ...ayudantes, busca: '  quitarPregunta(chat, requestId);\n', cambia: '' },
];
