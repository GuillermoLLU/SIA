const conexion = { fichero: '../conexion-del-chat.js', pruebas: ['./conexion-del-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./conexion-del-chat.test.js'] };

export const MUTANTES = [
  { ...conexion, busca: "clave = ''", cambia: "clave = 'a'" },
  { ...conexion, busca: "tokens = ''", cambia: "tokens = 'uno'" },
  { ...conexion, busca: "proyectos = ''", cambia: "proyectos = '7'" },
  { ...conexion, busca: 'DIRECCION.test(url) && ', cambia: '' },
  { ...conexion, busca: ' && VISIBLE.test(clave)', cambia: '' },
  { ...conexion, busca: "cabecera ? { 'x-sia-tokens': cabecera } : {}", cambia: "{ 'x-sia-tokens': cabecera }" },
  { ...conexion, busca: "join(',')", cambia: "join(';')" },
  { ...conexion, busca: '.map(Number)', cambia: '' },
  { ...ayudantes, busca: 'parte.trim()', cambia: 'parte' },
  { ...ayudantes, busca: '.filter((parte) => forma.test(parte))', cambia: '' },
];
