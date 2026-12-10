const cerrar = { fichero: '../cerrar-chat.js', pruebas: ['./cerrar-chat.test.js'] };

export const MUTANTES = [
  { ...cerrar, busca: 'conexion.abierto ?? ', cambia: '' },
  { ...cerrar, busca: '  if (!abierto) return;\n', cambia: '' },
  { ...cerrar, busca: '  abiertos.chats.delete(abierto.id);\n', cambia: '' },
  { ...cerrar, busca: '  abierto.corte.abort();\n', cambia: '' },
  { ...cerrar, busca: '  abiertos.contarLista();\n', cambia: '' },
];
