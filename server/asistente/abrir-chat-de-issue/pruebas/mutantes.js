const abrir = { fichero: '../abrir-chat-de-issue.js', pruebas: ['./abrir-chat-de-issue.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./abrir-chat-de-issue.test.js'] };
const retomar = { fichero: '../ayudantes-retomar.js', pruebas: ['./abrir-chat-de-issue.test.js'] };

export const MUTANTES = [
  { ...abrir, busca: "!(await permiso(conexion.req, 'issues'))", cambia: 'false' },
  { ...abrir, busca: '  if (!issue) return mandar', cambia: '  if (issue === undefined) return mandar' },
  { ...abrir, busca: 'abierto ? retomar(conexion, abierto) : ', cambia: '' },
  { ...abrir, busca: 'primero: presentar(issue)', cambia: 'primero: null' },
  { ...ayudantes, busca: "typeof escrito === 'string' && ", cambia: '' },
  { ...ayudantes, busca: 'ID.test(escrito) ? escrito : null', cambia: 'escrito' },
  { ...ayudantes, busca: '.find(', cambia: '.findLast(' },
  { ...retomar, busca: 'if (abierto.chat) mandar', cambia: 'mandar' },
  { ...retomar, busca: 'if (abierto.chat) ponerseAlDia', cambia: 'ponerseAlDia' },
  { ...retomar, busca: 'return abierto', cambia: 'return null' },
  { ...abrir, busca: 'permiso(conexion.req, ', cambia: 'permiso(null, ' },
  { ...abrir, busca: 'lanzar(conexion, ', cambia: 'lanzar(null, ' },
];
