const permiso = { fichero: '../permiso-de-chat.js', pruebas: ['./permiso-de-chat.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./permiso-de-chat.test.js'] };

export const MUTANTES = [
  { ...permiso, busca: '.catch(() => null)', cambia: '' },
  { ...ayudantes, busca: 'Array.isArray(contexto?.user?.views) && ', cambia: '' },
  { ...ayudantes, busca: 'views.includes(vista)', cambia: 'views.length > 0' },
  { ...ayudantes, busca: "get('a')", cambia: "get('b')" },
];
