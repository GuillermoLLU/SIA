export const MUTANTES = [
  { fichero: '../skills.js', busca: 'i > 0', cambia: 'i >= 0', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: '\'$2\')', cambia: '\'$1\')', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: '/^(["\'])((?:(?!\\1).)*)\\1$/', cambia: '/^(["\'])(.*)\\1$/', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: 'line.slice(i + 1).trim()', cambia: 'line.slice(i + 1)', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: 'line.slice(0, i).trim()', cambia: 'line.slice(0, i)', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: 'i + 1', cambia: 'i + 2', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: '/^(["\'])((?:(?!\\1).)*)\\1$/', cambia: '/^(.)((?:(?!\\1).)*)\\1$/', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: '/^(["\'])((?:(?!\\1).)*)\\1$/', cambia: '/^(["\'])((?:(?!\\1)\\w)*)\\1$/', pruebas: ['../skills.test.js'] },
  { fichero: '../skills.js', busca: '/^(["\'])((?:(?!\\1).)*)\\1$/', cambia: '/^(["\'])((?:(?!\\1).)+)\\1$/', pruebas: ['../skills.test.js'] },
];
