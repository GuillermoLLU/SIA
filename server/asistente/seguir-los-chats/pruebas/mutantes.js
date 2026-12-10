const seguir = { fichero: '../ayudantes.js', pruebas: ['./seguir-los-chats.test.js'] };

export const MUTANTES = [
  { ...seguir, busca: 'if (chat) ', cambia: '' },
  { ...seguir, busca: 'await abierto.listo', cambia: 'abierto.listo' },
];
