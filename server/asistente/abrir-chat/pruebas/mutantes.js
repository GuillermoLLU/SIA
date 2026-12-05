const abrir = { fichero: '../abrir-chat.js', pruebas: ['./abrir-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./abrir-chat.test.js'] };

export const MUTANTES = [
  { ...abrir, busca: "!(await permiso(conexion.req, 'chat'))", cambia: 'false' },
  { ...abrir, busca: 'pregunta.length > MAX_PREGUNTA', cambia: 'pregunta.length >= MAX_PREGUNTA' },
  { ...abrir, busca: 'pregunta ? { texto: pregunta } : null', cambia: '{ texto: pregunta }' },
  { ...ayudantes, busca: "typeof escrito === 'string' ? escrito.trim() : ''", cambia: "String(escrito ?? '').trim()" },
  { ...ayudantes, busca: 'escrito.trim()', cambia: 'escrito' },
];
