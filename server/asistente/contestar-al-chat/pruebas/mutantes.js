const contestar = { fichero: '../contestar-al-chat.js', pruebas: ['./contestar-al-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./contestar-al-chat.test.js'] };
const decidir = { fichero: '../ayudantes-contestar.js', pruebas: ['./contestar-al-chat.test.js'] };

export const MUTANTES = [
  { ...contestar, busca: '  if (!pregunta) return;\n', cambia: '' },
  { ...contestar, busca: 'pregunta.plan ? decidirPlan : elegir', cambia: 'elegir' },
  { ...contestar, busca: '  quitarPregunta(chat, requestId);\n', cambia: '' },
  { ...ayudantes, busca: 'respuestas?.[', cambia: 'respuestas[' },
  { ...ayudantes, busca: "typeof respuesta === 'string' ? respuesta : ''", cambia: 'respuesta' },
  { ...ayudantes, busca: 'aprobado && action && ', cambia: 'action && ' },
  { ...ayudantes, busca: 'aprobado && action && ', cambia: 'aprobado && ' },
  { ...decidir, busca: 'allow === true', cambia: 'Boolean(allow)' },
  { ...decidir, busca: 'aprobado ? APROBADO : RECHAZADO', cambia: 'APROBADO' },
  { ...decidir, busca: 'wasFreeform: false', cambia: 'wasFreeform: true' },
];
