const empezar = { fichero: '../empezar-chat.js', pruebas: ['./empezar-chat.test.js'] };

export const MUTANTES = [
  { ...empezar, busca: 'conexion.abierto || conexion.empezando', cambia: 'conexion.abierto' },
  { ...empezar, busca: 'conexion.abierto || conexion.empezando', cambia: 'conexion.empezando' },
  { ...empezar, busca: '  conexion.empezando = true;\n', cambia: '' },
  { ...empezar, busca: '(mensaje.issue ?? null) === null', cambia: '!mensaje.issue' },
  { ...empezar, busca: '(mensaje.issue ?? null) === null', cambia: 'mensaje.issue === null' },
  { ...empezar, busca: 'conexion.abierto = null', cambia: '' },
  { ...empezar, busca: 'conexion.empezando = false', cambia: '' },
  { ...empezar, busca: 'abrir(conexion, mensaje)', cambia: 'abrir(null, mensaje)' },
];
