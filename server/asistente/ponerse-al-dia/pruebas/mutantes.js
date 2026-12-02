const poner = { fichero: '../ponerse-al-dia.js', pruebas: ['./ponerse-al-dia.test.js'] };

export const MUTANTES = [
  { ...poner, busca: 'reset: true, ', cambia: '' },
  { ...poner, busca: '  for (const pregunta of chat.preguntas.values()) mandar(ws, pregunta);\n', cambia: '' },
];
