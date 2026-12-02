const comprobar = { fichero: '../comprobar-sesion.js', pruebas: ['./comprobar-sesion.test.js'] };

export const MUTANTES = [
  { ...comprobar, busca: 'if (loggedIn) seguir(chat);\n  else ', cambia: '' },
  { ...comprobar, busca: 'ok: false', cambia: 'ok: true' },
  { ...comprobar, busca: 'seguir(chat)', cambia: 'seguir(null)' },
];
