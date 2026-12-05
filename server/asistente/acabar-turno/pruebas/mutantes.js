const acabar = { fichero: '../acabar-turno.js', pruebas: ['./acabar-turno.test.js'] };

export const MUTANTES = [
  { ...acabar, busca: 'chat.ocupado = false', cambia: 'chat.ocupado = true' },
  { ...acabar, busca: '  chat.preguntas.clear();\n', cambia: '' },
  { ...acabar, busca: 'if (error) ', cambia: '' },
  { ...acabar, busca: '  enviarLoPendiente(chat);\n', cambia: '' },
];
